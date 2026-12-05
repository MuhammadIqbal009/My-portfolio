import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "../supabase-config.js";

export const supabase = isSupabaseConfigured() ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const MAX_IMAGE = 2 * 1024 * 1024;
const MAX_PDF = 5 * 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const pdfType = "application/pdf";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function message(text, type = "", target = "#message") {
  const node = $(target);
  if (!node) return;
  node.textContent = text;
  node.className = `message${type ? ` ${type}` : ""}`;
}

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function loginURL() {
  return new URL("login.html", window.location.href).href;
}

export async function requireAdmin() {
  if (!supabase) {
    window.location.replace(`${loginURL()}?error=${encodeURIComponent("Online editing is temporarily unavailable. Please try again later.")}`);
    return null;
  }
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) {
    window.location.replace(loginURL());
    return null;
  }
  const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (error || !data) {
    await supabase.auth.signOut();
    window.location.replace(`${loginURL()}?error=${encodeURIComponent(error ? "We couldn't confirm your access. Please try again." : "This account doesn't have access to the portfolio editor.")}`);
    return null;
  }
  return session.user;
}

export async function profileRow() {
  const { data, error } = await supabase.from("profiles").select("*").limit(1).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveProfile(changes) {
  const profile = await profileRow();
  const result = profile
    ? await supabase.from("profiles").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", profile.id).select().single()
    : await supabase.from("profiles").insert(changes).select().single();
  if (result.error) throw result.error;
  return result.data;
}

export async function rows(table, order = "sort_order") {
  const { data, error } = await supabase.from(table).select("*").order(order, { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function saveRecord(table, id, values) {
  const updatedValues = ["projects", "certificates", "education"].includes(table)
    ? { ...values, updated_at: new Date().toISOString() }
    : values;
  const result = id
    ? await supabase.from(table).update(updatedValues).eq("id", id).select().single()
    : await supabase.from(table).insert(values).select().single();
  if (result.error) throw result.error;
  return result.data;
}

export async function deleteRecord(table, id) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

function validateFile(file, bucket) {
  if (!file) throw new Error("Choose a file first.");
  if (bucket === "photos" && !imageTypes.includes(file.type)) throw new Error("Choose a JPG, PNG, or WebP image.");
  if (bucket === "cv" && file.type !== pdfType) throw new Error("CV must be a PDF file.");
  if (bucket === "certificates" && !imageTypes.includes(file.type) && file.type !== pdfType) throw new Error("Choose a JPG, PNG, WebP image, or PDF.");
  const isImage = imageTypes.includes(file.type);
  const maxBytes = isImage ? MAX_IMAGE : MAX_PDF;
  if (file.size > maxBytes) throw new Error(isImage ? "Image files must be 2 MB or smaller." : "PDF files must be 5 MB or smaller.");
  if (file.size === 0) throw new Error("The selected file is empty.");
}

async function compressedImage(file) {
  const bitmap = await createImageBitmap(file);
  const maxDimension = 2000;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Your browser could not prepare this image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Image compression failed.")), "image/webp", .82));
  if (blob.size > MAX_IMAGE) throw new Error("Compressed image is still larger than 2 MB. Choose a smaller image.");
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "image";
  return new File([blob], `${base}.webp`, { type: "image/webp", lastModified: Date.now() });
}

export function setupDropzone({ input, zone, preview, progress, bucket }) {
  const fileInput = typeof input === "string" ? $(input) : input;
  const dropZone = typeof zone === "string" ? $(zone) : zone;
  const previewNode = typeof preview === "string" ? $(preview) : preview;
  const progressNode = typeof progress === "string" ? $(progress) : progress;
  let selected = null;
  let previewURL = null;
  const displayFile = (file) => {
    try {
      validateFile(file, bucket);
      selected = file;
      if (previewURL) URL.revokeObjectURL(previewURL);
      previewURL = URL.createObjectURL(file);
      if (previewNode) {
        previewNode.hidden = false;
        if (file.type.startsWith("image/")) {
          previewNode.innerHTML = `<img class="file-preview" src="${previewURL}" alt="Selected image preview">`;
        } else {
          previewNode.innerHTML = `<p>Selected PDF: <strong>${escapeHTML(file.name)}</strong></p>`;
        }
      }
      message(`Ready to upload: ${file.name}`, "success");
    } catch (error) {
      selected = null;
      fileInput.value = "";
      if (previewNode) { previewNode.hidden = true; previewNode.replaceChildren(); }
      message(error.message, "error");
    }
  };
  fileInput.addEventListener("change", () => { if (fileInput.files[0]) displayFile(fileInput.files[0]); });
  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fileInput.click(); }
  });
  ["dragenter", "dragover"].forEach((name) => dropZone.addEventListener(name, (event) => {
    event.preventDefault(); dropZone.classList.add("dragover");
  }));
  ["dragleave", "drop"].forEach((name) => dropZone.addEventListener(name, (event) => {
    event.preventDefault(); dropZone.classList.remove("dragover");
  }));
  dropZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (!file) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.files = transfer.files;
    displayFile(file);
  });

  return {
    get file() { return selected; },
    clear() {
      selected = null;
      fileInput.value = "";
      if (previewURL) URL.revokeObjectURL(previewURL);
      previewURL = null;
      if (previewNode) { previewNode.hidden = true; previewNode.replaceChildren(); }
    },
    async upload(folder) {
      if (!selected) throw new Error("Choose a file first.");
      validateFile(selected, bucket);
      let uploadFile = selected;
      if (selected.type.startsWith("image/")) uploadFile = await compressedImage(selected);
      const cleanName = uploadFile.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const path = `${folder}/${crypto.randomUUID()}-${cleanName}`;
      if (progressNode) { progressNode.hidden = false; progressNode.value = 8; }
      let amount = 8;
      const timer = window.setInterval(() => {
        amount = Math.min(92, amount + Math.max(1, Math.round((94 - amount) * .12)));
        if (progressNode) progressNode.value = amount;
      }, 180);
      try {
        const { error } = await supabase.storage.from(bucket).upload(path, uploadFile, { contentType: uploadFile.type, cacheControl: "3600", upsert: false });
        if (error) throw error;
        const log = await supabase.from("uploads").insert({
          bucket,
          storage_path: path,
          file_name: selected.name,
          content_type: uploadFile.type,
          file_size: uploadFile.size
        });
        if (log.error) {
          await supabase.storage.from(bucket).remove([path]);
          throw log.error;
        }
        if (progressNode) progressNode.value = 100;
        const result = { path, fileName: selected.name, contentType: uploadFile.type, fileSize: uploadFile.size };
        selected = null;
        fileInput.value = "";
        if (previewURL) URL.revokeObjectURL(previewURL);
        previewURL = null;
        if (previewNode) { previewNode.hidden = true; previewNode.replaceChildren(); }
        return result;
      } finally {
        window.clearInterval(timer);
        window.setTimeout(() => { if (progressNode) { progressNode.hidden = true; progressNode.value = 0; } }, 900);
      }
    }
  };
}

export async function removeAsset(bucket, path) {
  if (!path) return;
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
  const { error: logError } = await supabase.from("uploads").delete().eq("bucket", bucket).eq("storage_path", path);
  if (logError) throw logError;
}

export function publicAsset(bucket, path) {
  if (!path) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

function show(error, target = "#message") {
  console.error(error);
  const details = String(error?.message || "");
  const normalized = details.toLowerCase();
  let friendly = "We couldn't complete that. Please check your connection and try again.";
  if (error?.constructor === Error && !error.code && !error.status) friendly = error.message;
  else if (error?.code === "23505") friendly = "That item already exists. Try a different name.";
  else if (error?.code === "42501" || /row-level security|permission denied|not allowed/.test(normalized)) friendly = "You don't have permission to make that change.";
  else if (/invalid login credentials/.test(normalized)) friendly = "The email or password isn't right. Please try again.";
  message(friendly, "error", target);
}
function val(form, name) { return String(new FormData(form).get(name) || "").trim(); }
function clearForm(form) {
  form.reset();
  const id = form.querySelector('[name="id"]');
  if (id) id.value = "";
  const submit = form.querySelector('[type="submit"]');
  if (submit) submit.textContent = "Save";
}
function fileInputFor(form) {
  return form.querySelector('input[type="file"]');
}
function asArray(value) {
  return String(value || "").split(/[\n,]/).map((part) => part.trim()).filter(Boolean);
}

async function initLogin() {
  const form = $("#login-form");
  const params = new URLSearchParams(location.search);
  if (params.get("error")) message(params.get("error"), "error");
  if (!supabase) {
    message("Online editing is temporarily unavailable. Please try again later.", "error");
    form.querySelector("button[type=submit]").disabled = true;
    return;
  }
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    const { data } = await supabase.from("admin_users").select("user_id").eq("user_id", session.user.id).maybeSingle();
    if (data) location.replace("dashboard.html");
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    message("Signing in…");
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: val(form, "email"), password: val(form, "password") });
      if (error) throw error;
      const { data: { user } } = await supabase.auth.getUser();
      const { data: adminRow, error: adminError } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
      if (adminError) throw adminError;
      if (!adminRow) {
        await supabase.auth.signOut();
        throw new Error("This account doesn't have access to the portfolio editor.");
      }
      location.replace("dashboard.html");
    } catch (error) {
      show(error);
      button.disabled = false;
    }
  });
}

function adminLayout(active, title) {
  const links = [
    ["dashboard.html", "Dashboard"], ["photos.html", "Photos"], ["certificates.html", "Certificates"],
    ["cv.html", "CV"], ["projects.html", "Projects"], ["experience.html", "Experience"], ["education.html", "Education"],
    ["skills.html", "Skills"], ["settings.html", "Settings"]
  ];
  document.body.innerHTML = `<div class="admin-shell"><aside class="sidebar"><a class="admin-brand" href="dashboard.html">Portfolio <span>Admin</span></a><nav class="admin-nav" aria-label="Admin pages">${links.map(([href, label]) => `<a href="${href}" class="${href === active ? "active" : ""}"${href === active ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav></aside><main class="admin-main"><header class="admin-top"><h1>${escapeHTML(title)}</h1><div class="admin-actions"><a class="admin-button secondary" href="../index.html" target="_blank" rel="noopener">View my website</a><button type="button" class="admin-button secondary" id="logout-button">Log out</button></div></header><div id="message" class="message" role="status" aria-live="polite"></div><div id="page-content"></div></main></div>`;
  $("#logout-button").addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) show(error);
    else location.replace("login.html");
  });
  return $("#page-content");
}

async function initDashboard(content) {
  const sections = [
    ["cv.html", "Upload your CV", "Add or replace the CV visitors can download."],
    ["certificates.html", "Add certificates", "Show your courses and achievements."],
    ["projects.html", "Edit projects", "Update the work featured on your website."],
    ["education.html", "Education", "Keep your studies and coursework current."],
    ["experience.html", "Experience", "Add roles, internships, and highlights."],
    ["skills.html", "Skills", "Choose the skills and tools to feature."],
    ["settings.html", "Profile settings", "Update your introduction and contact details."]
  ];
  content.innerHTML = `<section class="dashboard-welcome"><h2>Welcome back</h2><p>What would you like to update today?</p></section><div class="admin-grid dashboard-grid" aria-label="Website sections">${sections.map(([href, title, help]) => `<a class="dashboard-card" href="${href}"><strong>${title}</strong><span>${help}</span><b aria-hidden="true">→</b></a>`).join("")}</div>`;
}

async function initPhotos(content) {
  content.innerHTML = `<section class="admin-card"><h2>Upload profile or project photo</h2><p class="hint">Choose who the image belongs to, then add a short description for accessibility.</p><form id="photo-form" class="admin-form"><div class="form-grid"><div class="field"><label for="photo-target">Image belongs to</label><select id="photo-target" name="target"><option value="profile">Profile photo</option><option value="project">Project</option></select></div><div class="field" id="project-select-wrap" hidden><label for="photo-project">Project</label><select id="photo-project" name="project_id"></select></div><div class="field full"><label for="photo-alt">Image description</label><input id="photo-alt" name="alt" maxlength="160" placeholder="Example: Portrait in a blue shirt"></div></div><div id="drop-zone" class="drop-zone" role="button" tabindex="0" aria-label="Choose or drop an image"><strong>Drop an image here or browse</strong><span class="hint">JPG, PNG, WebP · maximum 2 MB before compression</span></div><input class="upload-hidden" id="file" type="file" accept="image/jpeg,image/png,image/webp"><div id="preview" hidden></div><progress id="progress" class="upload-progress" max="100" value="0" hidden></progress><div class="button-row"><button class="admin-button" type="submit">Save image</button><button class="admin-button danger" id="delete-photo" type="button">Delete selected image</button></div></form></section><section class="admin-card"><h2>Current profile image</h2><div id="current-profile"></div></section><section class="admin-card"><h2>Project images</h2><div class="table-wrap"><table><thead><tr><th>Project</th><th>Image</th><th>Action</th></tr></thead><tbody id="photo-projects"></tbody></table></div></section>`;
  const form = $("#photo-form");
  const picker = $("#photo-project");
  const projects = await rows("projects");
  picker.innerHTML = projects.map((project) => `<option value="${escapeHTML(project.id)}">${escapeHTML(project.title)}</option>`).join("");
  const drop = setupDropzone({ input: "#file", zone: "#drop-zone", preview: "#preview", progress: "#progress", bucket: "photos" });
  const target = $("#photo-target");
  let profile = await profileRow();
  function currentPath() {
    if (target.value === "profile") return profile?.profile_photo_path || null;
    return projects.find((project) => project.id === picker.value)?.image_path || null;
  }
  async function renderCurrent() {
    const path = profile?.profile_photo_path;
    $("#current-profile").innerHTML = path ? `<img class="preview-frame" src="${escapeHTML(publicAsset("photos", path))}" alt="Current profile photo">` : `<p class="hint">No uploaded profile photo yet.</p>`;
    $("#photo-projects").innerHTML = projects.map((project) => `<tr><td>${escapeHTML(project.title)}</td><td>${project.image_path ? `<img src="${escapeHTML(publicAsset("photos", project.image_path))}" alt="${escapeHTML(project.title)}" width="100">` : "No image"}</td><td><button class="admin-button secondary" type="button" data-select-project="${escapeHTML(project.id)}">Select</button></td></tr>`).join("");
  }
  await renderCurrent();
  $("#delete-photo").disabled = !currentPath();
  target.addEventListener("change", () => {
    $("#project-select-wrap").hidden = target.value !== "project";
    $("#delete-photo").disabled = !currentPath();
  });
  picker.addEventListener("change", () => { $("#delete-photo").disabled = !currentPath(); });
  $("#photo-projects").addEventListener("click", (event) => {
    const button = event.target.closest("[data-select-project]");
    if (!button) return;
    target.value = "project";
    $("#project-select-wrap").hidden = false;
    picker.value = button.dataset.selectProject;
    $("#delete-photo").disabled = !currentPath();
  });
  $("#delete-photo").addEventListener("click", async () => {
    const oldPath = currentPath();
    if (!oldPath || !confirm("Delete this selected photo?")) return;
    try {
      if (target.value === "profile") profile = await saveProfile({ profile_photo_path: null, profile_photo_alt: null });
      else {
        const { error } = await supabase.from("projects").update({ image_path: null, image_alt: null }).eq("id", picker.value);
        if (error) throw error;
      }
      await removeAsset("photos", oldPath);
      if (target.value === "profile") profile.profile_photo_path = null;
      else Object.assign(projects.find((project) => project.id === picker.value), { image_path: null, image_alt: null });
      await renderCurrent();
      message("Photo deleted.", "success");
    } catch (error) { show(error); }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (target.value === "project" && !picker.value) return message("Add a project before uploading a project photo.", "error");
    const oldPath = currentPath();
    if (oldPath && !confirm("Replace the current photo? The old file will be deleted after the new image is saved.")) return;
    let uploadedPath = null;
    let saved = false;
    try {
      const uploaded = await drop.upload("portfolio");
      uploadedPath = uploaded.path;
      if (target.value === "profile") profile = await saveProfile({ profile_photo_path: uploaded.path, profile_photo_alt: val(form, "alt") || null });
      else {
        const { error } = await supabase.from("projects").update({ image_path: uploaded.path, image_alt: val(form, "alt") || null }).eq("id", picker.value);
        if (error) throw error;
        Object.assign(projects.find((project) => project.id === picker.value), { image_path: uploaded.path, image_alt: val(form, "alt") || null });
      }
      saved = true;
      if (oldPath) await removeAsset("photos", oldPath);
      await renderCurrent();
      message("Saved. Your website is updated.", "success");
    } catch (error) {
      if (uploadedPath && !saved) {
        try { await removeAsset("photos", uploadedPath); } catch (cleanupError) { console.error("Could not clean up an unused photo upload.", cleanupError); }
      }
      show(error);
    }
  });
}

async function initCertificates(content) {
  content.innerHTML = `<section class="admin-card"><h2 id="certificate-form-title">Add certificate</h2><p class="hint">Add the certificate details and attach an image or PDF. The link is optional.</p><form id="certificate-form" class="admin-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label>Certificate name</label><input name="title" required maxlength="180" placeholder="Example: Introduction to Machine Learning"></div><div class="field"><label>Issuer</label><input name="issuer" maxlength="180" placeholder="Example: Coursera"></div><div class="field"><label>Date</label><input name="issued_on" placeholder="Example: 2025"></div><div class="field"><label>Link to verify</label><input name="verify_url" type="url" placeholder="https://example.com/verify"></div></div><div id="drop-zone" class="drop-zone" role="button" tabindex="0" aria-label="Choose certificate file"><strong>Drop a certificate image or PDF here</strong><span class="hint">Images up to 2 MB, PDFs up to 5 MB</span></div><input class="upload-hidden" id="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><div id="preview" hidden></div><progress id="progress" class="upload-progress" max="100" value="0" hidden></progress><div class="button-row"><button class="admin-button" type="submit">Save certificate</button><button class="admin-button secondary" id="cancel-edit" type="button">Cancel edit</button></div></form></section><section class="admin-card"><h2>Certificates</h2><div class="table-wrap"><table><thead><tr><th>Title</th><th>Issuer</th><th>Date</th><th>Actions</th></tr></thead><tbody id="certificate-rows"></tbody></table></div></section>`;
  const form = $("#certificate-form");
  const drop = setupDropzone({ input: "#file", zone: "#drop-zone", preview: "#preview", progress: "#progress", bucket: "certificates" });
  let data = await rows("certificates");
  const draw = () => { $("#certificate-rows").innerHTML = data.map((item) => `<tr><td>${escapeHTML(item.title)}</td><td>${escapeHTML(item.issuer || "")}</td><td>${escapeHTML(item.issued_on || "")}</td><td class="actions"><div class="row-actions"><button class="admin-button secondary" data-edit="${item.id}">Edit</button><button class="admin-button danger" data-delete="${item.id}">Delete</button></div></td></tr>`).join(""); };
  draw();
  $("#cancel-edit").addEventListener("click", () => { clearForm(form); drop.clear(); $("#certificate-form-title").textContent = "Add certificate"; });
  $("#certificate-rows").addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) {
      const row = data.find((item) => item.id === edit.dataset.edit);
      for (const [key, value] of Object.entries(row)) if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value || "";
      $("#certificate-form-title").textContent = "Edit certificate";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      const row = data.find((item) => item.id === del.dataset.delete);
      if (!confirm(`Delete certificate “${row.title}”?`)) return;
      try {
        await deleteRecord("certificates", row.id);
        if (row.file_path) await removeAsset("certificates", row.file_path);
        data = data.filter((item) => item.id !== row.id);
        draw();
        message("Certificate deleted.", "success");
      } catch (error) { show(error); }
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = val(form, "id");
    const previous = data.find((item) => item.id === id);
    const replacement = drop.file && previous?.file_path;
    if (replacement && !confirm("Replace the attached certificate file?")) return;
    let uploadedPath = null;
    let recordSaved = false;
    try {
      let filePath = previous?.file_path || null;
      let fileType = previous?.file_type || null;
      if (drop.file) {
        const uploaded = await drop.upload("certificates");
        uploadedPath = uploaded.path;
        filePath = uploaded.path;
        fileType = uploaded.contentType;
      }
      const saved = await saveRecord("certificates", id, {
        title: val(form, "title"), issuer: val(form, "issuer"), issued_on: val(form, "issued_on") || null,
        verify_url: val(form, "verify_url") || null, file_path: filePath, file_type: fileType,
        sort_order: previous?.sort_order ?? data.length + 1
      });
      recordSaved = true;
      if (replacement && previous.file_path) await removeAsset("certificates", previous.file_path);
      data = id ? data.map((item) => item.id === id ? saved : item) : [...data, saved];
      draw(); clearForm(form); drop.clear(); $("#certificate-form-title").textContent = "Add certificate";
      message("Saved. Your website is updated.", "success");
    } catch (error) {
      if (uploadedPath && !recordSaved) {
        try { await removeAsset("certificates", uploadedPath); } catch (cleanupError) { console.error("Could not clean up an unused certificate upload.", cleanupError); }
      }
      show(error);
    }
  });
}

async function initCV(content) {
  content.innerHTML = `<section class="admin-card"><h2>Current CV</h2><div id="current-cv"></div></section><section class="admin-card"><h2>Upload or replace CV</h2><p class="hint">Choose a PDF up to 5 MB. The latest CV will appear on your website.</p><form id="cv-form" class="admin-form"><div id="drop-zone" class="drop-zone" role="button" tabindex="0" aria-label="Choose CV PDF"><strong>Drop your CV PDF here or browse</strong><span class="hint">PDF · up to 5 MB</span></div><input class="upload-hidden" id="file" type="file" accept="application/pdf"><div id="preview" hidden></div><progress id="progress" class="upload-progress" max="100" value="0" hidden></progress><div class="button-row"><button class="admin-button" type="submit">Save CV</button><button class="admin-button danger" id="delete-cv" type="button">Delete current CV</button></div></form></section>`;
  let profile = await profileRow();
  const draw = () => {
    $("#current-cv").innerHTML = profile?.cv_path ? `<a class="admin-button secondary" href="${escapeHTML(publicAsset("cv", profile.cv_path))}" target="_blank" rel="noopener">Open current CV ↗</a><p class="hint">This is the file visitors can download.</p>` : `<p class="hint">No CV uploaded yet.</p>`;
    $("#delete-cv").disabled = !profile?.cv_path;
  };
  draw();
  const drop = setupDropzone({ input: "#file", zone: "#drop-zone", preview: "#preview", progress: "#progress", bucket: "cv" });
  $("#delete-cv").addEventListener("click", async () => {
    if (!profile?.cv_path || !confirm("Delete the current CV? This removes the public Download CV button.")) return;
    try {
      const path = profile.cv_path;
      profile = await saveProfile({ cv_path: null });
      await removeAsset("cv", path);
      draw(); message("CV deleted.", "success");
    } catch (error) { show(error); }
  });
  $("#cv-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (profile?.cv_path && !confirm("Replace the current CV with this PDF?")) return;
    let uploadedPath = null;
    let profileSaved = false;
    try {
      const oldPath = profile?.cv_path;
      const uploaded = await drop.upload("cv");
      uploadedPath = uploaded.path;
      profile = await saveProfile({ cv_path: uploaded.path });
      profileSaved = true;
      if (oldPath) await removeAsset("cv", oldPath);
      draw(); message("Saved. Your website is updated.", "success");
    } catch (error) {
      if (uploadedPath && !profileSaved) {
        try { await removeAsset("cv", uploadedPath); } catch (cleanupError) { console.error("Could not clean up an unused CV upload.", cleanupError); }
      }
      show(error);
    }
  });
}

async function initProjects(content) {
  content.innerHTML = `<section class="admin-card"><h2 id="project-form-title">Add project</h2><p class="hint">Add a clear summary and a few details. The project web address can link to a live demo.</p><form id="project-form" class="admin-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label>Project name</label><input name="title" required maxlength="140" placeholder="Example: Portfolio website"></div><div class="field full"><label>Short summary</label><input name="summary" required maxlength="280" placeholder="One sentence about what it does"></div><div class="field full"><label>Full description</label><textarea name="description" rows="4" maxlength="4000" placeholder="Describe the problem, your approach, and the result."></textarea></div><div class="field full"><label>Tools and technologies</label><input name="tech_stack" placeholder="Example: Python, TensorFlow, Streamlit"></div><div class="field"><label>GitHub link</label><input name="github_url" type="url" placeholder="https://github.com/you/project"></div><div class="field"><label>Project web address</label><input name="demo_url" type="url" placeholder="https://example.com"></div><label class="check-field"><input name="featured" type="checkbox"> Featured project</label></div><label for="project-file">Project image (optional)</label><div id="project-drop-zone" class="drop-zone" role="button" tabindex="0" aria-label="Choose or drop project image"><strong>Drop an image here or browse</strong><span class="hint">JPG, PNG, WebP · maximum 2 MB before compression</span></div><input class="upload-hidden" name="file" id="project-file" type="file" accept="image/jpeg,image/png,image/webp"><div id="project-preview" hidden></div><progress id="progress" class="upload-progress" max="100" value="0" hidden></progress><div class="button-row"><button class="admin-button" type="submit">Save project</button><button class="admin-button secondary" id="cancel-edit" type="button">Cancel edit</button></div></form></section><section class="admin-card"><h2>Projects</h2><div class="table-wrap"><table><thead><tr><th>Project</th><th>Tools and technologies</th><th>Actions</th></tr></thead><tbody id="project-rows"></tbody></table></div></section>`;
  const form = $("#project-form");
  const input = $("#project-file");
  let data = await rows("projects");
  const imageDrop = setupDropzone({ input, zone: "#project-drop-zone", preview: "#project-preview", progress: "#progress", bucket: "photos" });
  function draw() {
    $("#project-rows").innerHTML = data.map((item) => `<tr><td>${escapeHTML(item.title)}${item.featured ? " · Featured" : ""}</td><td>${escapeHTML((item.tech_stack || []).join(", "))}</td><td class="actions"><div class="row-actions"><button class="admin-button secondary" data-edit="${item.id}">Edit</button><button class="admin-button danger" data-delete="${item.id}">Delete</button></div></td></tr>`).join("");
  }
  draw();
  $("#cancel-edit").addEventListener("click", () => { clearForm(form); imageDrop.clear(); $("#project-form-title").textContent = "Add project"; });
  $("#project-rows").addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) {
      const item = data.find((row) => row.id === edit.dataset.edit);
      for (const [key, value] of Object.entries(item)) {
        const field = form.elements.namedItem(key);
        if (!field) continue;
        if (key === "tech_stack") field.value = (value || []).join(", ");
        else if (key === "featured") field.checked = Boolean(value);
        else field.value = value || "";
      }
      $("#project-form-title").textContent = "Edit project";
      if (item.image_path) {       $("#project-preview").innerHTML = `<img class="file-preview" src="${escapeHTML(publicAsset("photos", item.image_path))}" alt="Current ${escapeHTML(item.title)} project image">`; $("#project-preview").hidden = false; }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      const item = data.find((row) => row.id === del.dataset.delete);
      if (!confirm(`Delete project “${item.title}”?`)) return;
      try {
        await deleteRecord("projects", item.id);
        if (item.image_path) await removeAsset("photos", item.image_path);
        data = data.filter((row) => row.id !== item.id);
        draw(); message("Project deleted.", "success");
      } catch (error) { show(error); }
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = val(form, "id");
    const previous = data.find((item) => item.id === id);
    const imageFile = input.files[0];
    if (imageFile) {
      if (!imageTypes.includes(imageFile.type)) return message("Choose a JPG, PNG, or WebP image.", "error");
      if (imageFile.size > MAX_IMAGE) return message("Images must be 2 MB or smaller.", "error");
      if (previous?.image_path && !confirm("Replace the current project image?")) return;
    }
    const title = val(form, "title");
    const slug = (previous?.title === title ? previous.slug : "") || title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let uploadedPath = null;
    let recordSaved = false;
    try {
      let imagePath = previous?.image_path || null;
      if (imageFile) {
        const upload = await imageDrop.upload("projects");
        uploadedPath = upload.path;
        imagePath = upload.path;
      }
      const saved = await saveRecord("projects", id, {
        title, slug, summary: val(form, "summary"), description: val(form, "description"),
        tech_stack: asArray(val(form, "tech_stack")), github_url: val(form, "github_url") || null,
        demo_url: val(form, "demo_url") || null, image_path: imagePath,
        featured: form.elements.namedItem("featured").checked, sort_order: previous?.sort_order ?? data.length + 1
      });
      recordSaved = true;
      if (imageFile && previous?.image_path) await removeAsset("photos", previous.image_path);
      data = id ? data.map((item) => item.id === id ? saved : item) : [...data, saved];
      draw(); clearForm(form); $("#project-form-title").textContent = "Add project";
      $("#project-preview").hidden = true; input.value = "";
      message("Saved. Your website is updated.", "success");
    } catch (error) {
      if (uploadedPath && !recordSaved) {
        try { await removeAsset("photos", uploadedPath); } catch (cleanupError) { console.error("Could not clean up an unused project image.", cleanupError); }
      }
      show(error);
    }
  });
}

async function initExperience(content) {
  content.innerHTML = `<section class="admin-card"><h2 id="experience-form-title">Add experience</h2><p class="hint">Add a role or internship and a few highlights about what you did.</p><form id="experience-form" class="admin-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label>Company</label><input name="company" required placeholder="Example: AJK IT Board"></div><div class="field"><label>Role</label><input name="role" required placeholder="Example: Software Engineering Intern"></div><div class="field"><label>Start date</label><input name="start_date" placeholder="Example: June 2025"></div><div class="field"><label>End date</label><input name="end_date" placeholder="Example: August 2025 or Present"></div><div class="field full"><label>Summary</label><textarea name="summary" rows="3" placeholder="A short overview of your work"></textarea></div><div class="field full"><label>Responsibilities and outcomes (one per line)</label><textarea name="highlights" rows="4" placeholder="Example: Built a document question-answering app"></textarea></div><div class="field full"><label>Internship certificate (optional)</label><select name="certificate_id"><option value="">Choose a certificate, or leave this blank</option></select></div></div><div class="button-row"><button class="admin-button" type="submit">Save experience</button><button class="admin-button secondary" id="cancel-experience" type="button">Cancel edit</button></div></form></section><section class="admin-card"><h2>Experience</h2><div class="table-wrap"><table><thead><tr><th>Role</th><th>Dates</th><th>Actions</th></tr></thead><tbody id="experience-rows"></tbody></table></div></section>`;
  const expForm = $("#experience-form");
  let experiences = await rows("experience");
  const certificates = await rows("certificates");
  const certificateSelect = expForm.elements.namedItem("certificate_id");
  certificateSelect.insertAdjacentHTML("beforeend", certificates
    .map((certificate) => `<option value="${escapeHTML(certificate.id)}">${escapeHTML(certificate.title)}</option>`).join(""));
  const draw = () => {
    $("#experience-rows").innerHTML = experiences.map((item) => `<tr><td>${escapeHTML(item.role)} · ${escapeHTML(item.company)}</td><td>${escapeHTML(item.start_date || "")} – ${escapeHTML(item.end_date || "")}</td><td><div class="row-actions"><button class="admin-button secondary" data-exp-edit="${item.id}">Edit</button><button class="admin-button danger" data-exp-delete="${item.id}">Delete</button></div></td></tr>`).join("");
  };
  draw();
  $("#cancel-experience").onclick = () => { clearForm(expForm); $("#experience-form-title").textContent = "Add experience"; };
  $("#experience-rows").onclick = async (event) => {
    const edit = event.target.closest("[data-exp-edit]");
    const del = event.target.closest("[data-exp-delete]");
    if (edit) {
      const item = experiences.find((row) => row.id === edit.dataset.expEdit);
      for (const key of ["id", "company", "role", "start_date", "end_date", "summary", "certificate_id"]) expForm.elements.namedItem(key).value = item[key] || "";
      expForm.elements.namedItem("highlights").value = (item.highlights || []).join("\n");
      $("#experience-form-title").textContent = "Edit experience";
    }
    if (del) {
      const item = experiences.find((row) => row.id === del.dataset.expDelete);
      if (!confirm(`Delete ${item.role} at ${item.company}?`)) return;
      try { await deleteRecord("experience", item.id); experiences = experiences.filter((row) => row.id !== item.id); draw(); message("Experience deleted.", "success"); } catch (error) { show(error); }
    }
  };
  expForm.onsubmit = async (event) => {
    event.preventDefault();
    const id = val(expForm, "id");
    const old = experiences.find((item) => item.id === id);
    try {
      const saved = await saveRecord("experience", id, {
        company: val(expForm, "company"), role: val(expForm, "role"), start_date: val(expForm, "start_date") || null,
        end_date: val(expForm, "end_date") || null, summary: val(expForm, "summary"),
        highlights: asArray(val(expForm, "highlights")), certificate_id: val(expForm, "certificate_id") || null,
        sort_order: old?.sort_order ?? experiences.length + 1
      });
      experiences = id ? experiences.map((item) => item.id === id ? saved : item) : [...experiences, saved];
      draw(); clearForm(expForm); $("#experience-form-title").textContent = "Add experience"; message("Saved. Your website is updated.", "success");
    } catch (error) { show(error); }
  };
}

async function initEducation(content) {
  content.innerHTML = `<section class="admin-card"><h2 id="education-form-title">Add education</h2><p class="hint">Add a school, degree, or course. Dates, coursework, and website are optional.</p><form id="education-form" class="admin-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label>Title</label><input name="title" required maxlength="180" placeholder="Example: BS Software Engineering"></div><div class="field"><label>Institution</label><input name="institution" maxlength="220" placeholder="Example: University of Azad Jammu and Kashmir"></div><div class="field"><label>Location</label><input name="location" maxlength="160" placeholder="Example: Muzaffarabad"></div><div class="field"><label>Board (optional)</label><input name="board" maxlength="220" placeholder="Example: FBISE"></div><div class="field"><label>Start year</label><input name="start_year" maxlength="20" placeholder="Example: 2022"></div><div class="field"><label>End year</label><input name="end_year" maxlength="20" placeholder="Example: 2026"></div><div class="field full"><label>Website link</label><input name="website" type="url" maxlength="500" placeholder="https://example.edu"></div><div class="field full"><label>Coursework (one item per line)</label><textarea name="coursework" rows="5" placeholder="Example: Data Structures and Algorithms"></textarea></div></div><div class="button-row"><button class="admin-button" type="submit">Save education</button><button class="admin-button secondary" id="cancel-education" type="button">Cancel edit</button></div></form></section><section class="admin-card"><h2>Education entries</h2><div class="table-wrap"><table><thead><tr><th>Title</th><th>Institution</th><th>Years</th><th>Board</th><th>Actions</th></tr></thead><tbody id="education-rows"></tbody></table></div></section>`;
  const form = $("#education-form");
  let data = await rows("education");
  const draw = () => {
    $("#education-rows").innerHTML = data.map((item) => `<tr><td>${escapeHTML(item.title)}</td><td>${escapeHTML(item.institution || "")}</td><td>${escapeHTML([item.start_year, item.end_year].filter(Boolean).join(" – "))}</td><td>${escapeHTML(item.board || "")}</td><td class="actions"><div class="row-actions"><button class="admin-button secondary" data-edit="${item.id}">Edit</button><button class="admin-button danger" data-delete="${item.id}">Delete</button></div></td></tr>`).join("");
  };
  draw();
  $("#cancel-education").addEventListener("click", () => { clearForm(form); $("#education-form-title").textContent = "Add education"; });
  $("#education-rows").addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) {
      const item = data.find((row) => row.id === edit.dataset.edit);
      for (const key of ["id", "title", "institution", "location", "start_year", "end_year", "board", "website"]) {
        form.elements.namedItem(key).value = item[key] || "";
      }
      form.elements.namedItem("coursework").value = (item.coursework || []).join("\n");
      $("#education-form-title").textContent = "Edit education";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      const item = data.find((row) => row.id === del.dataset.delete);
      if (!confirm(`Delete education entry “${item.title}”?`)) return;
      try {
        await deleteRecord("education", item.id);
        data = data.filter((row) => row.id !== item.id);
        draw();
        message("Education entry deleted.", "success");
      } catch (error) { show(error); }
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = val(form, "id");
    const old = data.find((item) => item.id === id);
    try {
      const saved = await saveRecord("education", id, {
        title: val(form, "title"),
        institution: val(form, "institution") || null,
        location: val(form, "location") || null,
        start_year: val(form, "start_year") || null,
        end_year: val(form, "end_year") || null,
        board: val(form, "board") || null,
        website: val(form, "website") || null,
        coursework: asArray(val(form, "coursework")),
        sort_order: old?.sort_order ?? data.length + 1
      });
      data = id ? data.map((item) => item.id === id ? saved : item) : [...data, saved];
      draw();
      clearForm(form);
      $("#education-form-title").textContent = "Add education";
      message("Saved. Your website is updated.", "success");
    } catch (error) { show(error); }
  });
}

async function initSkills(content) {
  content.innerHTML = `<section class="admin-card"><h2 id="skill-form-title">Add skill</h2><p class="hint">Add a skill and group it with similar items. The level is optional.</p><form id="skill-form" class="admin-form"><input type="hidden" name="id"><div class="form-grid"><div class="field"><label>Skill name</label><input name="name" required maxlength="100" placeholder="Example: Python"></div><div class="field"><label>Category</label><input name="category" required placeholder="Example: Programming languages"></div><div class="field"><label>Level (optional)</label><input name="level" type="number" min="0" max="100" placeholder="Example: 80"></div></div><div class="button-row"><button class="admin-button" type="submit">Save skill</button><button class="admin-button secondary" id="cancel-skill" type="button">Cancel edit</button></div></form></section><section class="admin-card"><h2>Skills</h2><div class="table-wrap"><table><thead><tr><th>Skill</th><th>Category</th><th>Level</th><th>Actions</th></tr></thead><tbody id="skill-rows"></tbody></table></div></section>`;
  const form = $("#skill-form");
  let data = await rows("skills");
  const draw = () => { $("#skill-rows").innerHTML = data.map((item) => `<tr><td>${escapeHTML(item.name)}</td><td>${escapeHTML(item.category)}</td><td>${item.level == null ? "Not specified" : `${item.level}%`}</td><td><div class="row-actions"><button class="admin-button secondary" data-edit="${item.id}">Edit</button><button class="admin-button danger" data-delete="${item.id}">Delete</button></div></td></tr>`).join(""); };
  draw();
  $("#cancel-skill").onclick = () => { clearForm(form); $("#skill-form-title").textContent = "Add skill"; };
  $("#skill-rows").onclick = async (event) => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) {
      const item = data.find((row) => row.id === edit.dataset.edit);
      for (const key of ["id", "name", "category", "level"]) form.elements.namedItem(key).value = item[key] ?? "";
      $("#skill-form-title").textContent = "Edit skill";
    }
    if (del) {
      const item = data.find((row) => row.id === del.dataset.delete);
      if (!confirm(`Delete skill “${item.name}”?`)) return;
      try { await deleteRecord("skills", item.id); data = data.filter((row) => row.id !== item.id); draw(); message("Skill deleted.", "success"); } catch (error) { show(error); }
    }
  };
  form.onsubmit = async (event) => {
    event.preventDefault();
    const id = val(form, "id");
    const old = data.find((item) => item.id === id);
    const rawLevel = val(form, "level");
    const level = rawLevel === "" ? null : Number(rawLevel);
    if (level !== null && (!Number.isInteger(level) || level < 0 || level > 100)) return message("Level must be a number from 0 to 100.", "error");
    try {
      const saved = await saveRecord("skills", id, {
        name: val(form, "name"), category: val(form, "category"), level,
        sort_order: old?.sort_order ?? data.length + 1
      });
      data = id ? data.map((item) => item.id === id ? saved : item) : [...data, saved];
      draw(); clearForm(form); $("#skill-form-title").textContent = "Add skill"; message("Saved. Your website is updated.", "success");
    } catch (error) { show(error); }
  };
}

async function initSettings(content) {
  content.innerHTML = `<section class="admin-card"><h2>Profile settings</h2><p class="hint">These details appear in your introduction and Contact section.</p><form id="settings-form" class="admin-form"><div class="form-grid"><div class="field"><label>Full name</label><input name="full_name" required placeholder="Example: Muhammad Iqbal"></div><div class="field"><label>Job title</label><input name="job_title" required placeholder="Example: Software Engineer"></div><div class="field full"><label>Introduction</label><textarea name="intro" rows="2" placeholder="A short introduction for the top of your website"></textarea></div><div class="field full"><label>About me</label><textarea name="about_text" rows="5" placeholder="Share your background, interests, and experience"></textarea></div><div class="field"><label>Email</label><input name="email" type="email" required placeholder="name@example.com"></div><div class="field"><label>Phone</label><input name="phone" placeholder="Example: +92 300 1234567"></div><div class="field"><label>City</label><input name="city" placeholder="Example: Skardu"></div><div class="field"><label>Degree</label><input name="degree" placeholder="Example: BS Software Engineering"></div><div class="field"><label>University</label><input name="university" placeholder="Example: University of Azad Jammu and Kashmir"></div><div class="field"><label>Graduation year</label><input name="graduation_year" placeholder="Example: 2026"></div><div class="field"><label>Interests</label><input name="interests" placeholder="Example: AI and machine learning"></div><div class="field"><label>LinkedIn link</label><input name="linkedin_url" type="url" placeholder="https://linkedin.com/in/you"></div><div class="field"><label>GitHub link</label><input name="github_url" type="url" placeholder="https://github.com/you"></div><div class="field"><label>Facebook link</label><input name="facebook_url" type="url" placeholder="https://facebook.com/you"></div><div class="field"><label>Instagram link</label><input name="instagram_url" type="url" placeholder="https://instagram.com/you"></div><div class="field"><label>X link</label><input name="x_url" type="url" placeholder="https://x.com/you"></div><div class="field"><label>Website web address</label><input name="website_url" type="url" placeholder="https://example.com"></div></div><button class="admin-button" type="submit">Save settings</button></form></section>`;
  const form = $("#settings-form");
  try {
    const profile = await profileRow();
    if (profile) for (const [key, value] of Object.entries(profile)) {
      const field = form.elements.namedItem(key);
      if (field) field.value = value || "";
    }
    form.onsubmit = async (event) => {
      event.preventDefault();
      try {
        const data = Object.fromEntries(new FormData(form).entries());
        const saved = await saveProfile(data);
        for (const [key, value] of Object.entries(saved)) {
          const field = form.elements.namedItem(key);
          if (field) field.value = value || "";
        }
        message("Saved. Your website is updated.", "success");
      } catch (error) { show(error); }
    };
  } catch (error) { show(error); }
}

async function bootAdmin() {
  const user = await requireAdmin();
  if (!user) return;
  const page = document.body.dataset.adminPage;
  const titles = {
    "dashboard.html": "Dashboard", "photos.html": "Photos", "certificates.html": "Certificates",
    "cv.html": "CV", "projects.html": "Projects", "experience.html": "Experience",
    "education.html": "Education", "skills.html": "Skills", "settings.html": "Settings"
  };
  const content = adminLayout(page, titles[page] || "Admin");
  try {
    const handlers = {
      "dashboard.html": initDashboard, "photos.html": initPhotos, "certificates.html": initCertificates,
      "cv.html": initCV, "projects.html": initProjects, "experience.html": initExperience,
      "education.html": initEducation, "skills.html": initSkills, "settings.html": initSettings
    };
    await handlers[page](content);
  } catch (error) { show(error); }
}

if (document.body.dataset.adminPage === "login.html") initLogin();
else bootAdmin();
