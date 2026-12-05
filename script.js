import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "./supabase-config.js";

const FALLBACK_CV_PATH = "assets/Muhammad_Iqbal_CV.pdf";
const FALLBACK = {
  profile: {
    full_name: "Engr. Muhammad Iqbal",
    job_title: "Software Engineer",
    intro: "I build practical AI-powered applications and machine-learning pipelines.\nI enjoy turning ideas into useful cross-platform products.",
    about_text: "I’m pursuing a BS in Software Engineering (2022–2026) at the University of Azad Jammu and Kashmir in Muzaffarabad. My hands-on work spans machine learning, AI, web development, and API integration.\n\nI build AI-powered applications and machine-learning pipelines, including Intario AI, my final-year project. During my internship at AJK IT Board, I worked on practical AI/ML tasks and developed my problem-solving, teamwork, and analytical skills.",
    email: "akhonzadaiqbal@gmail.com",
    city: "Skardu",
    degree: "BS Software Engineering",
    university: "University of Azad Jammu and Kashmir, Muzaffarabad",
    graduation_year: "2026",
    interests: "AI engineering and machine learning",
    linkedin_url: "https://www.linkedin.com/in/muhammad-iqbal-79a0732a1/",
    github_url: "https://github.com/MuhammadIqbal009",
    facebook_url: "https://www.facebook.com/share/1E3JHnkVgQ/",
    instagram_url: "https://www.instagram.com/iqbal___009",
    x_url: "https://x.com/I9bal009",
    website_url: "",
    theme_color: "#2563eb",
    seo_title: "Engr. Muhammad Iqbal | Software Engineer",
    seo_description: "Engr. Muhammad Iqbal is a software engineer in Skardu, Gilgit-Baltistan, building AI-powered applications, machine learning pipelines, and cross-platform products.",
    profile_photo_path: "assets/images/Profile/profile1.jpeg",
    cv_path: null
  },
  skills: [
    ...["Python", "C++", "JavaScript", "PHP", "Dart", "C#"].map((name) => ({ name, category: "Programming Languages", level: null })),
    ...["TensorFlow", "PyTorch", "scikit-learn", "XGBoost", "LightGBM", "Neural Networks", "Computer Vision", "OpenCV"].map((name) => ({ name, category: "ML and AI", level: null })),
    ...["React", "Node.js", "Bootstrap", "HTML", "CSS", "REST APIs", "Flutter", "ARCore/ARKit", "Unity"].map((name) => ({ name, category: "Web and Mobile", level: null })),
    ...["MySQL", "MongoDB", "Google Cloud", "Firebase", "Cloudinary"].map((name) => ({ name, category: "Databases and Cloud", level: null })),
    ...["Git", "GitHub", "VS Code", "Figma", "MS Visio", "Tableau", "LaTeX", "Linux", "Windows", "Microsoft Word", "Microsoft Excel", "Microsoft PowerPoint"].map((name) => ({ name, category: "Tools", level: null }))
  ],
  languages: ["Balti (Native)", "Urdu (Native)", "English (Fluent)"],
  projects: [
    { title: "Intario AI", summary: "Final Year Project: cross-platform redesign app combining AI and augmented reality.", description: "Cross-platform app combining AI interior/exterior redesign with augmented reality.\nIntegrated the Decor8 AI API to generate redesigned rooms from user photos and chosen styles.\nDelivered 15 design features, including room redesign, virtual staging, style transfer, custom prompts, kitchen and bathroom remodelling, and outdoor design.\nBuilt three premium AR experiences with Unity and AR Foundation: wall-colour visualization, wall-decor placement, and interactive 3D furniture.", tech_stack: ["Flutter", "Dart", "Firebase", "Unity", "C#", "AR Foundation", "ARCore", "Decor8 AI API"], github_url: "https://github.com/MuhammadIqbal009/intario-ai", demo_url: null, image_path: "assets/images/Projects/Intario AI.jpg", featured: true },
    { title: "Equity in Post-HCT Survival Predictions", summary: "CIBMTR Kaggle competition two-stage survival pipeline; C-index 0.6856.", description: "Built a two-stage pipeline: classification predicts event occurrence and regression estimates survival time, combined into a unified risk score.\nApplied XGBoost, LightGBM, neural networks, feature engineering, and cross-validation to improve predictive performance and fairness.\nAchieved a C-index of 0.6856.", tech_stack: ["XGBoost", "LightGBM", "Neural Networks", "Feature Engineering", "Cross-Validation"], github_url: null, demo_url: null, image_path: "assets/images/Projects/Equity in Post-HCT Survival Predictions.png" },
    { title: "Car Brand Detection", summary: "CNN-based classifier for Chevrolet, Ford, and Toyota.", description: "Built an interactive Gradio interface to classify car images and display prediction confidence.", tech_stack: ["Python", "TensorFlow/Keras", "OpenCV", "NumPy", "Gradio"], github_url: "https://github.com/MuhammadIqbal009/Car_Brand_Detection", demo_url: null, image_path: "assets/images/Projects/Car Brand Detection.png" },
    { title: "PDF RAG Chatbot", summary: "Ask questions against PDF documents using retrieval-augmented generation.", description: "Extracts PDF text, chunks documents, and retrieves relevant content through an interactive Streamlit app.", tech_stack: ["Python", "Streamlit", "pypdf", "RAG"], github_url: "https://github.com/MuhammadIqbal009/PDF_RAG_Chatbot", demo_url: null, image_path: "assets/images/Projects/PDF-Based RAG Chatbot.jpg" }
  ],
  education: [
    { title: "BS Software Engineering", institution: "University of Azad Jammu and Kashmir", location: "Muzaffarabad", start_year: "2022", end_year: "2026", board: null, website: "https://uajk.edu.pk/", coursework: ["Programming Fundamentals", "OOP", "Data Structures and Algorithms", "DBMS", "Computer Networks", "Web Development", "Machine Learning", "Artificial Intelligence", "Computer Vision", "Internet of Things", "Final Year Project (Intario AI)"], sort_order: 1 },
    { title: "FSc Pre-Engineering", institution: "Public School and College", location: "Skardu", start_year: "2020", end_year: "2022", board: "FBISE (Federal Board of Intermediate and Secondary Education)", website: "https://www.pscskd.edu.pk/", coursework: [], sort_order: 2 },
    { title: "Matriculation", institution: "Khubaib College", location: "Skardu", start_year: "2018", end_year: "2020", board: "FBISE (Federal Board of Intermediate and Secondary Education)", website: "https://khubaibpakistan.org/khubaib-school-and-college-sakardu/", coursework: [], sort_order: 3 }
  ],
  experience: [
    { company: "AJK IT Board", role: "Intern", start_date: "June 2025", end_date: "August 2025", summary: "Completed an internship focused on practical AI and machine learning.", highlights: ["Gained practical exposure to AI and ML concepts and applications.", "Explored data preprocessing, basic ML algorithms, and AI-based problem solving.", "Developed understanding of intelligent systems, analytical thinking, and emerging AI technologies.", "Developed a PDF RAG Chatbot using Python, Streamlit, and pypdf."] }
  ],
  certificates: [
    { title: "Advanced Learning Algorithms", issuer: "DeepLearning.AI & Stanford University · Coursera", file_path: "assets/images/Certifiacates/Coursera Certificate Advanced Learning Algorithms.pdf" },
    { title: "Supervised Machine Learning: Regression and Classification", issuer: "DeepLearning.AI & Stanford University · Coursera", file_path: "assets/images/Certifiacates/Coursera Certificate Supervised Machine Learning.pdf" },
    { title: "Introduction to Generative AI for Developers with Copilot", issuer: "Microsoft · Coursera", file_path: "assets/images/Certifiacates/Coursera Certificate AI Developer.pdf" },
    { title: "Programming for Everybody", issuer: "University of Michigan · Coursera", file_path: "assets/images/Certifiacates/Coursera Python Programing.pdf" },
    { title: "Introduction to Front-End Development", issuer: "Meta · Coursera", file_path: "assets/images/Certifiacates/Coursera Certificate Front-End Development.pdf" },
    { title: "AI and Machine Learning Internship Certificate", issuer: "AJK IT Board", file_path: "assets/images/Certifiacates/AI and Machine Learning Internship Certificate.png" },
    { title: "AI Certificate", issuer: "", file_path: "assets/images/Certifiacates/AI Certificate.pdf" },
    { title: "Generative AI Certificate", issuer: "", file_path: "assets/images/Certifiacates/Generative AI Certificate.pdf" },
    { title: "Prompt AI Certificate", issuer: "", file_path: "assets/images/Certifiacates/Promp AI certificate.pdf" },
    { title: "Coursera Certificate Canva", issuer: "", file_path: "assets/images/Certifiacates/Coursera Certificate Canva.pdf" },
    { title: "Coursera Basic English", issuer: "", file_path: "assets/images/Certifiacates/Coursera Basic English.pdf" }
  ]
};

const configured = isSupabaseConfigured();
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const safeURL = (value) => {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
};
const assetURL = (bucket, path) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return safeURL(path);
  if (path.startsWith("assets/")) return path.replace(/ /g, "%20");
  if (!supabase) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
};
async function resolveCVURL(path) {
  const fallbackURL = new URL(FALLBACK_CV_PATH, document.baseURI).href;
  const uploadedURL = path ? safeURL(assetURL("cv", path)) : null;
  if (!uploadedURL) return fallbackURL;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(uploadedURL, { method: "HEAD", signal: controller.signal });
    const contentType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (response.ok && contentType === "application/pdf") return uploadedURL;
    console.warn("The uploaded CV is not publicly available as a PDF; using the bundled CV instead.");
  } catch (error) {
    console.warn("The uploaded CV could not be reached; using the bundled CV instead.", error);
  } finally {
    window.clearTimeout(timeout);
  }
  return fallbackURL;
}
const q = (selector) => document.querySelector(selector);
const empty = (container, text) => { container.innerHTML = `<p class="empty-state">${escapeHTML(text)}</p>`; };
function typeIntro() {
  const node = q("#typed-role");
  const roles = ["Software Engineer", "AI and ML Engineer"];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    node.textContent = roles[0];
    return;
  }
  let roleIndex = 0;
  let characterIndex = 0;
  let deleting = false;
  const typeNext = () => {
    const role = roles[roleIndex];
    if (deleting && characterIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      window.setTimeout(typeNext, 300);
      return;
    }
    node.textContent = role.slice(0, characterIndex);
    characterIndex += deleting ? -1 : 1;
    if (!deleting && characterIndex > role.length) {
      deleting = true;
      window.setTimeout(typeNext, 1200);
      return;
    }
    window.setTimeout(typeNext, deleting ? 45 : 85);
  };
  typeNext();
}
function formatExperienceDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "";
  const date = new Date(`${value}T00:00:00Z`);
  return date.toLocaleDateString(undefined, { month: "short", year: "numeric", timeZone: "UTC" });
}

async function loadTable(table, order = "sort_order") {
  if (!supabase) return FALLBACK[table] || [];
  const { data, error } = await supabase.from(table).select("*").order(order, { ascending: true });
  if (error) throw error;
  return data || [];
}

async function loadPortfolio() {
  let data = { ...FALLBACK };
  if (supabase) {
    try {
      const [profiles, skills, projects, education, experience, certificates] = await Promise.all([
        supabase.from("profiles").select("*").limit(1).maybeSingle(),
        loadTable("skills"),
        loadTable("projects"),
        loadTable("education"),
        loadTable("experience"),
        loadTable("certificates")
      ]);
      data = {
        profile: profiles.data || FALLBACK.profile,
        skills,
        projects,
        education,
        experience,
        certificates,
        languages: FALLBACK.languages
      };
      if (profiles.error) throw profiles.error;
    } catch (error) {
      console.error("Portfolio content could not be loaded.", error);
      data = { ...FALLBACK };
    }
  }
  if (supabase) await discoverMissingProjectImages(data.projects || [], data.profile?.profile_photo_path || FALLBACK.profile.profile_photo_path);
  const cvURL = await resolveCVURL(data.profile?.cv_path);
  renderPortfolio(data, cvURL);
}

function renderPortfolio(data, cvURL) {
  const profile = { ...FALLBACK.profile, ...(data.profile || {}) };
  const fullName = profile.full_name === "Muhammad Iqbal" ? "Engr. Muhammad Iqbal" : profile.full_name;
  document.documentElement.style.setProperty("--accent", profile.theme_color || "#2563eb");
  document.title = profile.seo_title === "Muhammad Iqbal | Software Engineer"
    ? FALLBACK.profile.seo_title
    : profile.seo_title || `${fullName} | ${profile.job_title}`;
  const description = document.querySelector('meta[name="description"]');
  if (description && profile.seo_description) description.content = profile.seo_description;
  const personSchema = q("#person-schema");
  if (personSchema) {
    personSchema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Person",
      name: fullName,
      alternateName: "Muhammad Iqbal",
      jobTitle: profile.job_title,
      email: profile.email ? `mailto:${profile.email}` : undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: profile.city || "Skardu",
        addressRegion: "Gilgit-Baltistan",
        addressCountry: "Pakistan"
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Azad Jammu and Kashmir"
      },
      sameAs: [profile.linkedin_url, profile.github_url, profile.facebook_url, profile.instagram_url, profile.x_url, profile.website_url].filter((url) => safeURL(url))
    });
  }
  q("#hero-name").textContent = fullName || FALLBACK.profile.full_name;
  const city = profile.city || FALLBACK.profile.city;
  const location = city === "Skardu" ? "Skardu, Gilgit-Baltistan, Pakistan" : city;
  q("#contact-location").textContent = location;
  q("#hero-intro").textContent = profile.intro || FALLBACK.profile.intro;
  typeIntro();
  q("#about-copy").innerHTML = (profile.about_text || FALLBACK.profile.about_text).split(/\n\s*\n/).map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("");
  const facts = [
    ["Education", profile.degree], ["University", profile.university], ["Graduation", profile.graduation_year], ["Focus", profile.interests]
  ].filter(([, value]) => value);
  q("#about-facts").innerHTML = facts.map(([label, value]) => `<div class="fact"><small>${escapeHTML(label)}</small><strong>${escapeHTML(value)}</strong></div>`).join("");
  q("#contact-languages").innerHTML = (data.languages || FALLBACK.languages).map((language) => `<span class="tag">${escapeHTML(language)}</span>`).join("");
  renderSocials(profile, cvURL);
  if (profile.email) {
    q("#contact-email .contact-email-address").textContent = profile.email;
  }
  loadProfilePhoto(profile);
  renderSkills(data.skills || []);
  renderProjects(data.projects || []);
  renderEducation(data.education || []);
  const experiences = data.experience || [];
  const certificates = data.certificates || [];
  const galleryCertificates = certificates.filter((certificate) =>
    !/internship/i.test(certificate.title || "")
    && !experiences.some((experience) => experience.certificate_id && experience.certificate_id === certificate.id)
  );
  renderExperience(experiences, certificates);
  renderCertificates(galleryCertificates);
  const internships = (data.experience || []).filter((item) => /intern/i.test(item.role || "")).length;
  q("#portfolio-stats").innerHTML = [
    [data.projects.length, "Projects"], [galleryCertificates.length, "Certificates"], [internships, "Internship"]
  ].map(([value, label]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join("");
  document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));
}

function loadProfilePhoto(profile) {
  const image = q("#profile-photo");
  const placeholder = q("#profile-photo-placeholder");
  const localURL = new URL(FALLBACK.profile.profile_photo_path, window.location.href).href;
  const preferredURL = assetURL("photos", profile.profile_photo_path) || localURL;
  image.alt = profile.profile_photo_alt || `Profile portrait of ${profile.full_name || FALLBACK.profile.full_name}`;
  image.hidden = false;
  placeholder.hidden = true;
  image.onerror = () => {
    if (image.src !== localURL) {
      image.src = localURL;
      return;
    }
    image.hidden = true;
    placeholder.hidden = false;
  };
  image.src = preferredURL;
}

function renderSocials(profile, cvURL) {
  const heroLinks = [["LinkedIn", profile.linkedin_url], ["GitHub", profile.github_url]]
    .filter(([, url]) => safeURL(url))
    .map(([label, url]) => `<a class="button button-outline button-small" href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a>`)
    .join("");
  const fallbackURL = new URL(FALLBACK_CV_PATH, document.baseURI).href;
  const href = safeURL(cvURL) || fallbackURL;
  const fileIcon = '<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M4 1.75h5l3 3v9.5H4zM9 1.75v3h3M6 8h4M6 10.5h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const cvLink = `<a class="button button-outline button-small cv-download" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${fileIcon}<span>Resume / CV</span></a>`;
  q("#hero-socials").innerHTML = `${heroLinks}${cvLink}`;

  const socials = [
    ["GitHub", profile.github_url, "github"],
    ["LinkedIn", profile.linkedin_url, "linkedin"],
    ["Facebook", profile.facebook_url, "facebook"],
    ["Instagram", profile.instagram_url, "instagram"],
    ["X", profile.x_url, "x-twitter"]
  ].filter(([, url]) => safeURL(url));
  q("#footer-socials").innerHTML = socials.map(([label, url, icon]) =>
    `<a class="footer-social-button" href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(label)}"><i class="fa-brands fa-${icon}" aria-hidden="true"></i></a>`
  ).join("");
}

function renderSkills(skills) {
  const root = q("#skills-list");
  if (!skills.length) return empty(root, "Skills will be added soon.");
  const grouped = skills.reduce((groups, skill) => {
    const category = skill.category || "Skills";
    (groups[category] ||= []).push(skill);
    return groups;
  }, {});
  root.innerHTML = Object.entries(grouped).map(([category, items]) =>
    `<article class="skill-card reveal"><h3>${escapeHTML(category)}</h3><div class="skill-chips">${items.map((item) => `<span class="tag skill-chip">${escapeHTML(item.name)}</span>`).join("")}</div></article>`).join("");
}

function renderProjects(projects) {
  const root = q("#projects-list");
  const filters = q("#project-filters");
  if (!projects.length) return empty(root, "Projects will be added soon.");
  const technologies = [...new Set(projects.flatMap((project) => project.tech_stack || []))].sort();
  filters.innerHTML = [`<button class="filter-button" type="button" aria-pressed="true" data-filter="all">All</button>`, ...technologies.map((tech) => `<button class="filter-button" type="button" aria-pressed="false" data-filter="${escapeHTML(tech)}">${escapeHTML(tech)}</button>`)].join("");
  root.innerHTML = projects.map((project, index) => {
    const image = assetURL("photos", project.image_path);
    const tech = project.tech_stack || [];
    return `<article class="project-card reveal" data-project-index="${index}" data-tech="${escapeHTML(tech.join("|"))}">
      <div class="project-image">${image ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(project.image_alt || `${project.title} project image`)}" loading="lazy">` : `<div class="project-placeholder" aria-label="${escapeHTML(project.title)} placeholder"><span aria-hidden="true">${escapeHTML(projectInitials(project.title))}</span></div>`}</div>
      <div class="project-content"><p class="eyebrow">${project.title === "Intario AI" ? "Final Year Project" : project.featured ? "Featured project" : "Project"}</p><h3>${escapeHTML(project.title)}</h3><p>${escapeHTML(project.summary || project.description || "")}</p>
        <div class="tag-list">${tech.slice(0, 5).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("")}</div>
        <div class="project-actions"><button class="button button-outline button-small project-details" type="button" data-index="${index}">Details</button>${project.github_url ? `<a class="button button-outline button-small" href="${escapeHTML(safeURL(project.github_url) || "#")}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ""}${project.demo_url ? `<a class="button button-outline button-small" href="${escapeHTML(safeURL(project.demo_url) || "#")}" target="_blank" rel="noopener noreferrer">Live demo ↗</a>` : ""}</div>
      </div></article>`;
  }).join("");
  filters.onclick = (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    filters.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    const filter = button.dataset.filter;
    root.querySelectorAll(".project-card").forEach((card) => {
      card.hidden = filter !== "all" && !card.dataset.tech.split("|").includes(filter);
    });
  };
  root.onclick = (event) => {
    const button = event.target.closest(".project-details");
    if (!button) return;
    const project = projects[Number(button.dataset.index)];
    showProjectDialog(project);
  };
}

function showProjectDialog(project) {
  const image = assetURL("photos", project.image_path);
  const dialogImage = q("#dialog-image");
  dialogImage.hidden = !image;
  if (image) {
    dialogImage.src = image;
    dialogImage.alt = project.image_alt || `${project.title} project image`;
  }
  const description = (project.description || project.summary || "").split(/\n/).filter(Boolean);
  q("#dialog-description").innerHTML = description.length > 1
    ? `<ul class="project-detail-list">${description.map((line) => `<li>${escapeHTML(line)}</li>`).join("")}</ul>`
    : `<p>${escapeHTML(description[0] || "")}</p>`;
  q("#dialog-image-placeholder").hidden = Boolean(image);
  q("#dialog-image-placeholder").textContent = projectInitials(project.title);
  q("#dialog-title").textContent = project.title;
  q("#dialog-tech").innerHTML = (project.tech_stack || []).map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join("");
  q("#dialog-links").innerHTML = [[project.github_url, "GitHub"], [project.demo_url, "Live demo"]].filter(([url]) => safeURL(url)).map(([url, label]) => `<a href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join("");
  q("#project-dialog").showModal();
}

function projectInitials(title = "") {
  return title.split(/[^a-z0-9]+/i).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

function normalizeFileName(value = "") {
  return value.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

async function discoverMissingProjectImages(projects, profilePhotoPath) {
  const profilePhotoName = normalizeFileName(String(profilePhotoPath || "").split(/[?#]/)[0].split("/").pop());
  const missing = projects.filter((project) => {
    const imageName = normalizeFileName(String(project.image_path || "").split(/[?#]/)[0].split("/").pop());
    if (imageName && imageName === profilePhotoName) project.image_path = null;
    return !project.image_path;
  });
  if (!missing.length || !supabase) return;
  const bucket = supabase.storage.from("photos");
  const { data: rootFiles, error: rootError } = await bucket.list("", { limit: 1000 });
  if (rootError) {
    console.error("Project images could not be loaded.", rootError);
    return;
  }
  const paths = (rootFiles || []).filter((item) => item.id).map((item) => item.name);
  const folders = (rootFiles || []).filter((item) => !item.id && ["projects", "portfolio"].includes(item.name.toLowerCase()));
  for (const folder of folders) {
    const { data, error } = await bucket.list(folder.name, { limit: 1000 });
    if (error) {
      console.error("Some project images could not be loaded.", error);
      continue;
    }
    paths.push(...(data || []).filter((item) => item.id).map((item) => `${folder.name}/${item.name}`));
  }
  const aliases = {
    "intario ai": ["intario ai"],
    "equity in post hct survival predictions": ["equity in post hct survival predictions", "post hct survival"],
    "car brand detection": ["car brand detection"],
    "pdf rag chatbot": ["pdf rag chatbot", "pdf based rag chatbot"]
  };
  for (const project of missing) {
    const projectName = normalizeFileName(project.title);
    const candidates = aliases[projectName] || [projectName];
    const match = paths.find((path) => candidates.includes(normalizeFileName(path.split("/").pop())))
      || paths.find((path) => candidates.some((candidate) => normalizeFileName(path.split("/").pop()).includes(candidate)));
    if (match) project.image_path = match;
  }
}

function renderEducation(items) {
  const root = q("#education-list");
  if (!items.length) return empty(root, "Education details will be added soon.");
  root.innerHTML = items.map((item) => {
    const period = [item.start_year, item.end_year].filter(Boolean).join(" – ");
    const institution = String(item.institution || "").trim();
    const location = String(item.location || "").trim();
    const locationSuffix = ` ${location}`.toLocaleLowerCase();
    const institutionName = location && institution.toLocaleLowerCase().endsWith(locationSuffix)
      ? institution.slice(0, -locationSuffix.length).trim()
      : institution;
    const website = safeURL(item.website);
    const institutionMarkup = institutionName
      ? website
        ? `<a class="education-institution" href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer">${escapeHTML(institutionName)}</a>`
        : escapeHTML(institutionName)
      : "";
    const details = [institutionMarkup, location ? escapeHTML(location) : ""].filter(Boolean).join(" · ");
    const coursework = item.coursework || [];
    return `<article class="timeline-card education-card reveal"><p class="timeline-meta">${escapeHTML(item.title || "")}${period ? `<span class="education-period">${escapeHTML(period)}</span>` : ""}</p>${details ? `<p class="education-details">${details}</p>` : ""}${website ? `<a class="button button-outline button-small education-website" href="${escapeHTML(website)}" target="_blank" rel="noopener noreferrer">Visit website <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : ""}${item.board ? `<span class="education-board">Board: ${escapeHTML(item.board)}</span>` : ""}${coursework.length ? `<div class="coursework" aria-label="Coursework">${coursework.map((course) => `<span class="tag">${escapeHTML(course)}</span>`).join("")}</div>` : ""}</article>`;
  }).join("");
}

function renderExperience(items, certificates) {
  const root = q("#experience-list");
  if (!items.length) return empty(root, "Experience details will be added soon.");
  root.innerHTML = items.map((item) => {
    const internship = /intern/i.test(item.role || "") || /ajk it board/i.test(item.company || "");
    const linked = certificates.filter((certificate) =>
      (item.certificate_id && certificate.id === item.certificate_id)
      || (internship && /internship/i.test(certificate.title || ""))
    );
    const attachments = linked.map((certificate) => {
      const path = certificate.file_path || localCertificateFile(certificate.title);
      const file = assetURL("certificates", path);
      if (!file) return "";
      const image = /\.(png|jpe?g|webp|gif)$/i.test(path || "");
      return `<div class="experience-certificate"><p class="experience-certificate-label">Internship Certificate</p>${image
        ? `<button class="experience-certificate-thumb" type="button" data-certificate-url="${escapeHTML(file)}" data-certificate-title="${escapeHTML(certificate.title)}" aria-label="View internship certificate"><img src="${escapeHTML(file)}" alt="Internship Certificate" loading="lazy"></button>`
        : `<a class="button button-outline button-small" href="${escapeHTML(file)}" target="_blank" rel="noopener noreferrer">View Certificate</a>`}</div>`;
    }).join("");
    return `<article class="timeline-card reveal"><p class="timeline-meta">${escapeHTML(item.company || "")} · ${escapeHTML(formatExperienceDate(item.start_date))}${item.end_date ? ` – ${escapeHTML(formatExperienceDate(item.end_date))}` : ""}</p><h3>${escapeHTML(item.role || "")}</h3><p>${escapeHTML(item.summary || "")}</p><ul>${(item.highlights || []).map((line) => `<li>${escapeHTML(line)}</li>`).join("")}</ul>${attachments}</article>`;
  }).join("");
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-certificate-url]");
    if (!button) return;
    q("#certificate-preview").src = button.dataset.certificateUrl;
    q("#certificate-preview").alt = `${button.dataset.certificateTitle} certificate`;
    q("#certificate-dialog").showModal();
  });
}

function renderCertificates(items) {
  const root = q("#certificates-list");
  if (!items.length) return empty(root, "Certificates will be added soon.");
  root.innerHTML = items.map((item, index) => {
    const localFile = localCertificateFile(item.title);
    const path = item.file_path || localFile;
    const file = assetURL("certificates", path);
    const image = file && /\.(png|jpe?g|webp|gif)$/i.test(path || "");
    const pdf = file && /\.pdf$/i.test(path || "");
    return `<article class="certificate-card reveal">${image ? `<button type="button" class="certificate-open" data-index="${index}" aria-label="Preview ${escapeHTML(item.title)}"><img class="certificate-preview" src="${escapeHTML(file)}" alt="${escapeHTML(item.title)} certificate" loading="lazy"></button>` : pdf ? `<a class="pdf-card" href="${escapeHTML(file)}" target="_blank" rel="noopener noreferrer"><span class="pdf-icon" aria-hidden="true">PDF</span><span>View PDF</span></a>` : ""}<h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.issuer || "")}${item.issued_on ? ` · ${escapeHTML(item.issued_on)}` : ""}</p>${item.verify_url && safeURL(item.verify_url) ? `<a class="certificate-file-link" href="${escapeHTML(safeURL(item.verify_url))}" target="_blank" rel="noopener noreferrer">Verify certificate ↗</a>` : ""}${file && !image && !pdf ? `<a class="certificate-file-link" href="${escapeHTML(file)}" target="_blank" rel="noopener noreferrer">View certificate ↗</a>` : ""}</article>`;
  }).join("");
  root.onclick = (event) => {
    const button = event.target.closest(".certificate-open");
    if (!button) return;
    const item = items[Number(button.dataset.index)];
    showCertificatePreview(item);
  };
}

function showCertificatePreview(item) {
  const url = assetURL("certificates", item.file_path || localCertificateFile(item.title));
  if (!url) return;
  q("#certificate-preview").src = url;
  q("#certificate-preview").alt = `${item.title} certificate`;
  q("#certificate-dialog").showModal();
}

function localCertificateFile(title = "") {
  const normalized = title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const files = {
    "ai and machine learning internship certificate": "AI and Machine Learning Internship Certificate.png",
    "ai certificate": "AI Certificate.pdf",
    "coursera basic english": "Coursera Basic English.pdf",
    "coursera certificate ai developer": "Coursera Certificate AI Developer.pdf",
    "coursera certificate advanced learning algorithms": "Coursera Certificate Advanced Learning Algorithms.pdf",
    "coursera certificate canva": "Coursera Certificate Canva.pdf",
    "coursera certificate front end development": "Coursera Certificate Front-End Development.pdf",
    "coursera certificate supervised machine learning": "Coursera Certificate Supervised Machine Learning.pdf",
    "coursera python programing": "Coursera Python Programing.pdf",
    "generative ai certificate": "Generative AI Certificate.pdf",
    "promp ai certificate": "Promp AI certificate.pdf",
    "advanced learning algorithms": "Coursera Certificate Advanced Learning Algorithms.pdf",
    "supervised machine learning regression and classification": "Coursera Certificate Supervised Machine Learning.pdf",
    "programming for everybody": "Coursera Python Programing.pdf",
    "introduction to front end development": "Coursera Certificate Front-End Development.pdf",
    "introduction to generative ai for developers with copilot": "Coursera Certificate AI Developer.pdf",
    "prompt ai certificate": "Promp AI certificate.pdf"
  };
  const filename = files[normalized];
  return filename ? `assets/images/Certifiacates/${filename}` : null;
}

const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
}), { threshold: .12 });

function setupHeroCanvas() {
  const hero = q("#home");
  const canvas = q("#hero-canvas");
  const context = canvas?.getContext("2d");
  if (!hero || !canvas || !context) {
    console.error("The Hero canvas could not be initialized.");
    return;
  }

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let elapsed = 0;
  let lastFrameTime = 0;
  let animationFrame = null;
  let heroVisible = false;
  let pageVisible = !document.hidden;
  let nodes = [];
  let edges = [];
  let codeLines = [];

  function project(node, time) {
    const depth = (node.depth + time * 0.025) % 1;
    const perspective = 0.72 + depth * 0.58;
    return {
      x: width / 2 + (node.x - width / 2) * perspective + Math.sin(time * 0.18 + node.phase) * node.drift,
      y: height / 2 + (node.y - height / 2) * perspective + Math.cos(time * 0.15 + node.phase) * node.drift * 0.55,
      depth,
      radius: 0.8 + depth * 1.6
    };
  }

  function buildScene() {
    const columns = Math.max(7, Math.min(14, Math.ceil(width / 145)));
    const rows = Math.max(4, Math.min(8, Math.ceil(height / 100)));
    nodes = [];
    edges = [];
    codeLines = [];

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        nodes.push({
          x: ((column + 0.5 + (Math.random() - 0.5) * 0.45) / columns) * width,
          y: ((row + 0.5 + (Math.random() - 0.5) * 0.45) / rows) * height,
          depth: Math.random(),
          phase: Math.random() * Math.PI * 2,
          drift: 7 + Math.random() * 15,
          row,
          column
        });
      }
    }

    nodes.forEach((node, index) => {
      const addEdge = (rowOffset, columnOffset) => {
        const nextRow = node.row + rowOffset;
        const nextColumn = node.column + columnOffset;
        if (nextRow >= rows || nextColumn < 0 || nextColumn >= columns) return;
        const nextIndex = nextRow * columns + nextColumn;
        edges.push({ from: index, to: nextIndex, phase: Math.random() });
      };
      addEdge(0, 1);
      addEdge(1, 0);
      if (Math.random() > 0.32) addEdge(1, 1);
      if (Math.random() > 0.55) addEdge(1, -1);
    });

    for (let index = 0; index < 5; index += 1) {
      codeLines.push({
        text: ["0101  NEURAL / AI  010101", "const model = learn(data)", "01 0 1  // inference"][index % 3],
        x: Math.random() * width,
        y: height * (0.12 + Math.random() * 0.76),
        speed: 5 + Math.random() * 11
      });
    }
  }

  function drawWaves(time) {
    for (let layer = 0; layer < 3; layer += 1) {
      const baseline = height * (0.56 + layer * 0.12);
      const phase = time * (0.16 + layer * 0.025) + layer * 1.8;
      context.beginPath();
      context.moveTo(0, height);
      for (let x = 0; x <= width + 18; x += 18) {
        const wave = Math.sin(x * 0.004 + phase) * 13 + Math.sin(x * 0.0019 - phase * 0.7) * 21;
        context.lineTo(x, baseline + wave);
      }
      context.lineTo(width, height);
      context.closePath();
      const gradient = context.createLinearGradient(0, baseline - 26, 0, height);
      gradient.addColorStop(0, `rgba(37, 99, 235, ${0.055 + layer * 0.016})`);
      gradient.addColorStop(0.55, `rgba(96, 165, 250, ${0.04 + layer * 0.012})`);
      gradient.addColorStop(1, `rgba(139, 92, 246, ${0.05 + layer * 0.012})`);
      context.fillStyle = gradient;
      context.fill();
      context.strokeStyle = `rgba(96, 165, 250, ${0.08 + layer * 0.022})`;
      context.lineWidth = 1;
      context.stroke();
    }
  }

  function drawNetwork(time) {
    const projected = nodes.map((node) => project(node, time));
    edges.forEach((edge) => {
      const start = projected[edge.from];
      const end = projected[edge.to];
      const depth = (start.depth + end.depth) / 2;
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.strokeStyle = `rgba(96, 165, 250, ${0.1 + depth * 0.2})`;
      context.lineWidth = 0.65 + depth * 0.6;
      context.stroke();

      const progress = (time * 0.28 + edge.phase) % 1;
      const pulseX = start.x + (end.x - start.x) * progress;
      const pulseY = start.y + (end.y - start.y) * progress;
      context.beginPath();
      context.arc(pulseX, pulseY, 1.1 + depth * 1.4, 0, Math.PI * 2);
      context.fillStyle = `rgba(191, 219, 254, ${0.6 + depth * 0.36})`;
      context.shadowColor = "#60a5fa";
      context.shadowBlur = 7 + depth * 10;
      context.fill();
      context.shadowBlur = 0;
    });

    projected.forEach((node) => {
      context.beginPath();
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(147, 197, 253, ${0.4 + node.depth * 0.56})`;
      context.shadowColor = node.depth > 0.55 ? "#8b5cf6" : "#2563eb";
      context.shadowBlur = 6 + node.depth * 12;
      context.fill();
      context.shadowBlur = 0;
    });
  }

  function drawCode(time) {
    context.save();
    context.font = "10px ui-monospace, SFMono-Regular, Consolas, monospace";
    codeLines.forEach((line, index) => {
      const x = (line.x + time * line.speed) % (width + 260) - 130;
      context.fillStyle = index % 2 ? "rgba(147, 197, 253, .075)" : "rgba(167, 139, 250, .08)";
      context.fillText(line.text, x, line.y);
    });
    context.restore();
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const ambient = context.createLinearGradient(0, 0, width, height);
    ambient.addColorStop(0, "rgba(37, 99, 235, .065)");
    ambient.addColorStop(0.55, "rgba(11, 17, 32, 0)");
    ambient.addColorStop(1, "rgba(139, 92, 246, .06)");
    context.fillStyle = ambient;
    context.fillRect(0, 0, width, height);
    drawWaves(time);
    drawCode(time);
    drawNetwork(time);
  }

  function resize() {
    const bounds = hero.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    buildScene();
    draw(elapsed);
  }

  function animate(timestamp) {
    if (animationFrame === null) return;
    if (!lastFrameTime) lastFrameTime = timestamp;
    elapsed += Math.min((timestamp - lastFrameTime) / 1000, 0.05);
    lastFrameTime = timestamp;
    draw(elapsed);
    animationFrame = window.requestAnimationFrame(animate);
  }

  function updateAnimation() {
    const shouldAnimate = heroVisible && pageVisible && !motionPreference.matches;
    if (shouldAnimate && animationFrame === null) {
      lastFrameTime = 0;
      animationFrame = window.requestAnimationFrame(animate);
    } else if (!shouldAnimate && animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
      lastFrameTime = 0;
    }
  }

  resize();
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting && entry.intersectionRatio >= 0.01;
    updateAnimation();
  }, { rootMargin: "0px 0px -1px 0px", threshold: 0.01 });
  visibilityObserver.observe(hero);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    pageVisible = !document.hidden;
    updateAnimation();
  });
  motionPreference.addEventListener("change", updateAnimation);
}

function setupCursorEffect() {
  const effect = q("#cursor-effect");
  const ring = q(".cursor-ring");
  const dot = q(".cursor-dot");
  if (!effect || !ring || !dot) return;

  const desktopPointer = window.matchMedia("(min-width: 961px) and (hover: hover) and (pointer: fine)");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let targetX = 0;
  let targetY = 0;
  let ringX = 0;
  let ringY = 0;
  let dotX = 0;
  let dotY = 0;
  let pointerReady = false;
  let animationFrame = null;

  const place = (element, x, y) => {
    element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  };
  const updateAvailability = () => {
    if (desktopPointer.matches && !motionPreference.matches) return;
    effect.hidden = true;
    effect.classList.remove("is-visible");
    pointerReady = false;
    if (animationFrame !== null) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  };
  const animate = () => {
    ringX += (targetX - ringX) * 0.16;
    ringY += (targetY - ringY) * 0.16;
    dotX += (targetX - dotX) * 0.48;
    dotY += (targetY - dotY) * 0.48;
    place(ring, ringX, ringY);
    place(dot, dotX, dotY);
    if (Math.abs(targetX - ringX) + Math.abs(targetY - ringY) > 0.2) {
      animationFrame = window.requestAnimationFrame(animate);
    } else {
      animationFrame = null;
    }
  };

  document.addEventListener("pointermove", (event) => {
    if (!desktopPointer.matches || motionPreference.matches || event.pointerType !== "mouse") return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (!pointerReady) {
      ringX = dotX = targetX;
      ringY = dotY = targetY;
      pointerReady = true;
      place(ring, ringX, ringY);
      place(dot, dotX, dotY);
    }
    effect.hidden = false;
    effect.classList.add("is-visible");
    if (animationFrame === null) animationFrame = window.requestAnimationFrame(animate);
  }, { passive: true });
  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) effect.classList.remove("is-visible");
  });
  window.addEventListener("blur", () => effect.classList.remove("is-visible"));
  desktopPointer.addEventListener("change", updateAvailability);
  motionPreference.addEventListener("change", updateAvailability);
  updateAvailability();
}

function setupInteractions() {
  const themeToggle = q("#theme-toggle");
  const storedTheme = localStorage.getItem("portfolio-theme");
  document.documentElement.dataset.theme = storedTheme === "light" ? "light" : "dark";
  const updateThemeButton = () => {
    const light = document.documentElement.dataset.theme === "light";
    themeToggle.textContent = light ? "☾" : "☀";
    themeToggle.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  updateThemeButton();
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("portfolio-theme", next);
    updateThemeButton();
  });
  const toggle = q("#menu-toggle");
  const nav = q("#nav-links");
  toggle.addEventListener("click", () => {
    const opened = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(opened));
    toggle.setAttribute("aria-label", opened ? "Close navigation menu" : "Open navigation menu");
  });
  nav.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
    }
  });
  q("#current-year").textContent = String(new Date().getFullYear());
  const topButton = q("#back-to-top");
  window.addEventListener("scroll", () => topButton.classList.toggle("visible", window.scrollY > 500), { passive: true });
  topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  const sections = [...document.querySelectorAll("main section[id]")];
  const navAnchors = [...document.querySelectorAll(".nav-links a")];
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) navAnchors.forEach((link) => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => activeObserver.observe(section));
  document.querySelectorAll("dialog .dialog-close").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
  document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  });
  q("#contact-email").addEventListener("click", (event) => {
    if (window.matchMedia("(max-width: 600px)").matches) {
      event.preventDefault();
      window.location.href = `mailto:${q("#contact-email .contact-email-address").textContent.trim()}`;
      return;
    }
    event.preventDefault();
    window.open("https://mail.google.com/mail/?view=cm&fs=1&to=akhonzadaiqbal@gmail.com", "_blank", "noopener,noreferrer");
  });
}

setupHeroCanvas();
setupCursorEffect();
setupInteractions();
loadPortfolio();
