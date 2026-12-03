# Engr. Muhammad Iqbal — Portfolio

A static, responsive portfolio for GitHub Pages with Supabase Auth, Postgres, and public Storage. The public website uses only the Supabase anon/publishable key. Never add a Supabase `service_role` key to any frontend file or GitHub repository.

## Files and folders

```text
portfolio/
├── index.html
├── style.css
├── script.js
├── supabase-config.js
├── 404.html
├── favicon.svg
├── robots.txt
├── sitemap.xml
├── README.md
├── .gitignore
├── supabase-setup.sql
├── admin/
│   ├── login.html
│   ├── dashboard.html
│   ├── photos.html
│   ├── certificates.html
│   ├── cv.html
│   ├── projects.html
│   ├── experience.html
│   ├── education.html
│   ├── skills.html
│   ├── settings.html
│   ├── admin.css
│   └── admin.js
└── assets/
    ├── images/
    │   ├── Certifiacates/
    │   ├── Projects/
    │   └── Profile/
    └── icons/
```

## 1. Create Supabase for free

1. Create a free account at [supabase.com](https://supabase.com/) and create a project.
2. In **SQL Editor**, open a new query, paste in `supabase-setup.sql`, then run it.
3. In **Project Settings → API**, copy the Project URL and the public `anon`/publishable key into `supabase-config.js`.
4. Open **Authentication → Users**, choose **Add user**, and create the email/password for your private admin account. Confirm the email if confirmation is enabled.
5. Copy that user's UUID from the Users list. Back in SQL Editor run:

   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
   ```

   This is the allow-list for the admin panel. Do not share the password or UUID publicly.

6. In **Authentication → URL Configuration**, set the Site URL to your GitHub Pages URL and add these Redirect URLs:
   - `https://YOUR-GITHUB-USERNAME.github.io/**`
   - `http://localhost:8000/**` (for local testing)
7. Keep the Supabase project URL and anon key in `supabase-config.js`. A frontend anon key is designed to be public; by itself it does not bypass database/storage Row Level Security. The SQL enables RLS, allows public reads only for portfolio content/files, and limits content writes and file upload/delete to the user listed in `admin_users`. The service-role key bypasses RLS and must never be exposed in a browser.

The Storage buckets `photos`, `certificates`, and `cv` are public so visitors can view portfolio media. Their write policies still restrict upload, update, and deletion to your authenticated admin account. Image uploads are limited to 2 MB; PDFs to 5 MB.

## 2. Configure and publish on GitHub Pages

1. Replace both placeholders in `supabase-config.js` with the Supabase Project URL and anon key.
2. Create a GitHub repository, for example `YOUR-GITHUB-USERNAME.github.io`, and upload the portfolio folder contents to its repository root (the `index.html` must be at the root).
3. In the repository, open **Settings → Pages**. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Wait for the Pages deployment. Your site is usually at `https://YOUR-GITHUB-USERNAME.github.io/`.
5. If you use a project repository instead of the username repository, update the URL in `sitemap.xml`, `robots.txt`, and the Supabase Auth redirect allow-list.

Because GitHub Pages is static hosting, the database and file uploads are provided by Supabase. No paid web host or server is required.

## 3. Log in and use the admin panel

Open `https://YOUR-GITHUB-USERNAME.github.io/admin/login.html` and sign in using the Supabase Auth user you created and allowed in `admin_users`.

The dashboard has simple cards for your CV, certificates, projects, education, experience, skills, and profile settings. The admin HTML and JavaScript are necessarily downloadable because GitHub Pages is static hosting; privacy is enforced by Supabase Auth and database/storage RLS rather than by hiding source files. All admin pages verify the session and admin allow-list. Upload forms check file type and size, compress images in the browser, show a preview and upload progress, and ask before replacing/deleting content. The Experience editor can optionally attach a certificate to an experience record. Only public, non-secret portfolio information belongs in the database.

The CV button appears after a CV PDF is uploaded and automatically points to the latest file saved in the profile record.

## 4. Add and maintain content

- **New project:** Admin → Projects → enter a title, description, tech stack, and optional repository/demo links; upload a project image if available.
- **New certificate:** Admin → Certificates → add title, issuer, optional date/verification URL, and optional image or PDF.
- **Education:** Admin → Education → add, edit, or delete education entries, including optional board and coursework.
- **Photos:** Admin → Photos → select profile or project image, choose a file, preview, then upload.
- **CV:** Admin → CV → upload a PDF to replace the current download.
- **Profile:** Admin → Settings. Save changes to the profile record.

Existing content is seeded by `supabase-setup.sql`. If Supabase is unavailable or not configured, the public page uses the bundled starter content.

The Hero has one large profile portrait, loaded from the profile's photo path first and falling back to `assets/images/Profile/profile1.jpeg`; if neither is available it shows an “MI” placeholder. About contains profile text and education/focus facts only. Languages appear as small chips in Contact. Project cards use their own screenshots when available, never the profile portrait. Empty project image fields are matched against names in the public photo library; bundled screenshots are used by the offline fallback, and unmatched projects get a neutral initials placeholder. Replace project photos anytime in **Admin → Photos** or while editing a project in **Admin → Projects**.

The Certificates gallery contains the bundled certificates except internship certificates, which appear under their matching Experience card. Gallery PDFs appear as “View PDF” cards and images open in a lightbox. When Supabase is configured, records uploaded through **Admin → Certificates** are read from the `certificates` table and public Storage bucket. The optional `experience.certificate_id` column associates a certificate with an experience record; when empty, internship certificate titles are matched to internship experience. Run the following migration in the live Supabase project to enable explicit selection in Admin → Experience:

```sql
ALTER TABLE public.experience
  ADD COLUMN IF NOT EXISTS certificate_id uuid
  REFERENCES public.certificates(id) ON DELETE SET NULL;

UPDATE public.experience AS e
SET certificate_id = (
  SELECT c.id
  FROM public.certificates AS c
  WHERE c.title ILIKE '%AI and Machine Learning Internship Certificate%'
  ORDER BY c.created_at, c.id
  LIMIT 1
)
WHERE e.company = 'AJK IT Board'
  AND e.role ILIKE '%intern%'
  AND EXISTS (
    SELECT 1
    FROM public.certificates AS c
    WHERE c.title ILIKE '%AI and Machine Learning Internship Certificate%'
  );
```

Coursera verification URLs can be set through the certificate editor's Verify URL field.

Existing Supabase tables for removed sections can be left in place; dropping them is optional.

The Education section is populated from the `education` table, with public read access and admin-only writes. Its setup SQL creates and seeds three entries without storing marks, grades, percentages, or CGPA.

Upload `Iqbal_CV_.pdf` in **Admin → CV** to make the public Download CV button appear. The CV is not bundled with the source project.

## 5. Final testing checklist

- [ ] Confirm `supabase-config.js` contains only the Project URL and anon/publishable key; no service-role key.
- [ ] Confirm RLS is enabled and your own Auth UUID is in `public.admin_users`.
- [ ] Open the public site and check that profile, skills, projects, certificates, and links display.
- [ ] Test login, logout, and direct access to every `/admin/` page while logged out.
- [ ] Upload a valid image/PDF; test oversized and invalid files; try replace and delete confirmations.
- [ ] Upload a CV and check the public Download CV button opens the latest PDF.
- [ ] Check the mobile menu, keyboard focus, light/dark toggle, project filters/modal, education timeline, and certificate preview.
- [ ] Test the contact mailto link, social links, 404 page, and responsive layouts.
- [ ] Check the browser console and network panel for errors and review the Pages deployment status.

## Contact form and free-tier note

The contact form uses a `mailto:` fallback and does not send data to a third-party service. Supabase free-tier quotas and availability are managed by Supabase; check their current plan limits before uploading many large files.
