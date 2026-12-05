-- Run this file in Supabase SQL Editor after creating the project.
-- Do not put a service_role key in the website. Admin access is granted by
-- inserting your authenticated user's UUID into public.admin_users below.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default 'Engr. Muhammad Iqbal',
  job_title text not null default 'Software Engineer',
  intro text not null default 'AI and machine learning enthusiast.',
  about_text text,
  email text not null default 'akhonzadaiqbal@gmail.com',
  phone text,
  city text,
  degree text,
  university text,
  graduation_year text,
  interests text,
  linkedin_url text,
  github_url text,
  facebook_url text,
  instagram_url text,
  x_url text,
  website_url text,
  theme_color text not null default '#2563eb',
  seo_title text,
  seo_description text,
  profile_photo_path text,
  profile_photo_alt text,
  cv_path text,
  updated_at timestamptz not null default now()
);
alter table public.profiles add column if not exists profile_photo_alt text;
alter table public.profiles add column if not exists facebook_url text;
alter table public.profiles add column if not exists instagram_url text;
alter table public.profiles add column if not exists x_url text;

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Skills',
  level integer check (level between 0 and 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  description text not null default '',
  tech_stack text[] not null default '{}',
  github_url text,
  demo_url text,
  image_path text,
  image_alt text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.projects add column if not exists image_alt text;

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  start_date text,
  end_date text,
  summary text,
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  institution text,
  location text,
  start_year text,
  end_year text,
  board text,
  website text,
  coursework text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.education add column if not exists board text;
alter table public.education add column if not exists website text;

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  issued_on text,
  verify_url text,
  file_path text,
  file_type text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.experience
  add column if not exists certificate_id uuid references public.certificates(id) on delete set null;

create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('photos', 'certificates', 'cv')),
  storage_path text not null,
  file_name text not null,
  content_type text not null,
  file_size integer not null check (file_size > 0),
  created_at timestamptz not null default now(),
  unique (bucket, storage_path)
);

alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.experience enable row level security;
alter table public.education enable row level security;
alter table public.certificates enable row level security;
alter table public.uploads enable row level security;

grant select on public.profiles, public.skills, public.projects, public.experience,
  public.education, public.certificates to anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert, update, delete on public.profiles, public.skills, public.projects,
  public.experience, public.education, public.certificates to authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, delete on public.uploads to authenticated;

drop policy if exists "Admin can read own admin row" on public.admin_users;
create policy "Admin can read own admin row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','skills','projects','experience','education','certificates'] loop
    execute format('drop policy if exists "Public can read %1$s" on public.%1$I', table_name);
    execute format('create policy "Public can read %1$s" on public.%1$I for select to anon, authenticated using (true)', table_name);
    execute format('drop policy if exists "Portfolio admin can insert %1$s" on public.%1$I', table_name);
    execute format('create policy "Portfolio admin can insert %1$s" on public.%1$I for insert to authenticated with check (public.is_portfolio_admin())', table_name);
    execute format('drop policy if exists "Portfolio admin can update %1$s" on public.%1$I', table_name);
    execute format('create policy "Portfolio admin can update %1$s" on public.%1$I for update to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin())', table_name);
    execute format('drop policy if exists "Portfolio admin can delete %1$s" on public.%1$I', table_name);
    execute format('create policy "Portfolio admin can delete %1$s" on public.%1$I for delete to authenticated using (public.is_portfolio_admin())', table_name);
  end loop;
end $$;

drop policy if exists "Admin can read uploads" on public.uploads;
create policy "Admin can read uploads" on public.uploads
  for select to authenticated using (public.is_portfolio_admin());
drop policy if exists "Admin can insert uploads" on public.uploads;
create policy "Admin can insert uploads" on public.uploads
  for insert to authenticated with check (public.is_portfolio_admin());
drop policy if exists "Admin can delete uploads" on public.uploads;
create policy "Admin can delete uploads" on public.uploads
  for delete to authenticated using (public.is_portfolio_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos', 'photos', true, 2097152, array['image/jpeg','image/png','image/webp']),
  ('certificates', 'certificates', true, 5242880, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('cv', 'cv', true, 5242880, array['application/pdf'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read portfolio files" on storage.objects;
create policy "Public can read portfolio files" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('photos', 'certificates', 'cv'));
drop policy if exists "Portfolio admin can upload files" on storage.objects;
create policy "Portfolio admin can upload files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('photos', 'certificates', 'cv') and public.is_portfolio_admin());
drop policy if exists "Portfolio admin can update files" on storage.objects;
create policy "Portfolio admin can update files" on storage.objects
  for update to authenticated
  using (bucket_id in ('photos', 'certificates', 'cv') and public.is_portfolio_admin())
  with check (bucket_id in ('photos', 'certificates', 'cv') and public.is_portfolio_admin());
drop policy if exists "Portfolio admin can delete files" on storage.objects;
create policy "Portfolio admin can delete files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('photos', 'certificates', 'cv') and public.is_portfolio_admin());

-- Starter profile and portfolio content are safe to re-run (unique records are skipped).
insert into public.profiles (
  id, full_name, job_title, intro, about_text, email, phone, city, degree, university, graduation_year,
  interests, linkedin_url, github_url, facebook_url, instagram_url, x_url, theme_color, seo_title, seo_description
)
select
  '00000000-0000-4000-8000-000000000001'::uuid,
  'Engr. Muhammad Iqbal', 'Software Engineer',
  E'I build practical AI-powered applications and machine-learning pipelines.\nI enjoy turning ideas into useful cross-platform products.',
  E'I’m pursuing a BS in Software Engineering (2022–2026) at the University of Azad Jammu and Kashmir in Muzaffarabad. My hands-on work spans machine learning, AI, web development, and API integration.\n\nI build AI-powered applications and machine-learning pipelines, including Intario AI, my final-year project. During my internship at AJK IT Board, I worked on practical AI/ML tasks and developed my problem-solving, teamwork, and analytical skills.',
  'akhonzadaiqbal@gmail.com', '03410186090', 'Skardu', 'BS Software Engineering',
  'University of Azad Jammu and Kashmir, Muzaffarabad', '2026',
  'AI engineering and machine learning',
  'https://www.linkedin.com/in/muhammad-iqbal-79a0732a1/',
  'https://github.com/MuhammadIqbal009',
  'https://www.facebook.com/share/1E3JHnkVgQ/',
  'https://www.instagram.com/iqbal___009',
  'https://x.com/I9bal009', '#2563eb',
  'Engr. Muhammad Iqbal | Software Engineer',
  'Engr. Muhammad Iqbal is a software engineer in Skardu, Gilgit-Baltistan, building AI-powered applications, machine learning pipelines, and cross-platform products.'
where not exists (select 1 from public.profiles);

update public.profiles
set facebook_url = coalesce(facebook_url, 'https://www.facebook.com/share/1E3JHnkVgQ/'),
    instagram_url = coalesce(instagram_url, 'https://www.instagram.com/iqbal___009'),
    x_url = coalesce(x_url, 'https://x.com/I9bal009')
where facebook_url is null or instagram_url is null or x_url is null;

update public.profiles
set full_name = 'Engr. Muhammad Iqbal',
    job_title = 'Software Engineer',
    intro = E'I build practical AI-powered applications and machine-learning pipelines.\nI enjoy turning ideas into useful cross-platform products.',
    about_text = E'I’m pursuing a BS in Software Engineering (2022–2026) at the University of Azad Jammu and Kashmir in Muzaffarabad. My hands-on work spans machine learning, AI, web development, and API integration.\n\nI build AI-powered applications and machine-learning pipelines, including Intario AI, my final-year project. During my internship at AJK IT Board, I worked on practical AI/ML tasks and developed my problem-solving, teamwork, and analytical skills.',
    city = 'Skardu',
    degree = 'BS Software Engineering',
    university = 'University of Azad Jammu and Kashmir, Muzaffarabad',
    graduation_year = '2026',
    interests = 'AI engineering and machine learning',
    linkedin_url = 'https://www.linkedin.com/in/muhammad-iqbal-79a0732a1/',
    github_url = 'https://github.com/MuhammadIqbal009',
    theme_color = '#2563eb',
    seo_title = 'Engr. Muhammad Iqbal | Software Engineer',
    seo_description = 'Engr. Muhammad Iqbal is a software engineer in Skardu, Gilgit-Baltistan, building AI-powered applications, machine learning pipelines, and cross-platform products.',
    updated_at = now();

insert into public.skills (name, category, level, sort_order)
select seed.name, seed.category, null, seed.sort_order
from (values
  ('Python','Programming Languages',1),('C++','Programming Languages',2),('JavaScript','Programming Languages',3),
  ('PHP','Programming Languages',4),('Dart','Programming Languages',5),('C#','Programming Languages',6),
  ('TensorFlow','ML and AI',7),('PyTorch','ML and AI',8),('scikit-learn','ML and AI',9),
  ('XGBoost','ML and AI',10),('LightGBM','ML and AI',11),('Neural Networks','ML and AI',12),
  ('Computer Vision','ML and AI',13),('OpenCV','ML and AI',14),
  ('React','Web and Mobile',15),('Node.js','Web and Mobile',16),('Bootstrap','Web and Mobile',17),
  ('HTML','Web and Mobile',18),('CSS','Web and Mobile',19),('REST APIs','Web and Mobile',20),
  ('Flutter','Web and Mobile',21),('ARCore/ARKit','Web and Mobile',22),('Unity','Web and Mobile',23),
  ('MySQL','Databases and Cloud',24),('MongoDB','Databases and Cloud',25),('Google Cloud','Databases and Cloud',26),
  ('Firebase','Databases and Cloud',27),('Cloudinary','Databases and Cloud',28),
  ('Git','Tools',29),('GitHub','Tools',30),('VS Code','Tools',31),('Figma','Tools',32),
  ('MS Visio','Tools',33),('Tableau','Tools',34),('LaTeX','Tools',35),('Linux','Tools',36),
  ('Windows','Tools',37),('Microsoft Word','Tools',38),('Microsoft Excel','Tools',39),
  ('Microsoft PowerPoint','Tools',40)
) as seed(name,category,sort_order)
where not exists (select 1 from public.skills s where s.name = seed.name);

delete from public.skills where name in ('Dart & C#', 'Git & GitHub');

update public.skills set category = 'Programming Languages', level = null where name in ('Python','C++','JavaScript','PHP','Dart','C#');
update public.skills set category = 'ML and AI', level = null where name in ('TensorFlow','PyTorch','scikit-learn','XGBoost','LightGBM','Neural Networks','Computer Vision','OpenCV');
update public.skills set category = 'Web and Mobile', level = null where name in ('React','Node.js','Bootstrap','HTML','CSS','REST APIs','Flutter','ARCore/ARKit','Unity');
update public.skills set category = 'Databases and Cloud', level = null where name in ('MySQL','MongoDB','Google Cloud','Firebase','Cloudinary');
update public.skills set category = 'Tools', level = null where name in ('Git','GitHub','VS Code','Figma','MS Visio','Tableau','LaTeX','Linux','Windows','Microsoft Word','Microsoft Excel','Microsoft PowerPoint');

update public.projects target
set image_path = coalesce(target.image_path, legacy.image_path)
from public.projects legacy
where target.slug = 'intario-ai' and legacy.slug = 'interio-ai';

delete from public.projects legacy
where legacy.slug = 'interio-ai'
  and exists (select 1 from public.projects target where target.slug = 'intario-ai');

update public.projects
set title = 'Intario AI', slug = 'intario-ai'
where slug = 'interio-ai'
  and not exists (select 1 from public.projects target where target.slug = 'intario-ai');

insert into public.projects (title, slug, summary, description, tech_stack, github_url, image_path, sort_order)
select seed.title, seed.slug, seed.summary, seed.description, seed.tech_stack, seed.github_url, null, seed.sort_order
from (values
  ('Intario AI','intario-ai','Final Year Project: cross-platform redesign app combining AI and augmented reality.',E'Cross-platform app combining AI interior/exterior redesign with augmented reality.\nIntegrated the Decor8 AI API to generate redesigned rooms from user photos and chosen styles.\nDelivered 15 design features, including room redesign, virtual staging, style transfer, custom prompts, kitchen and bathroom remodelling, and outdoor design.\nBuilt three premium AR experiences with Unity and AR Foundation: wall-colour visualization, wall-decor placement, and interactive 3D furniture.',array['Flutter','Dart','Firebase','Unity','C#','AR Foundation','ARCore','Decor8 AI API']::text[],'https://github.com/MuhammadIqbal009/intario-ai',1),
  ('Equity in Post-HCT Survival Predictions','post-hct-survival','CIBMTR Kaggle competition two-stage survival pipeline; C-index 0.6856.',E'Built a two-stage pipeline: classification predicts event occurrence and regression estimates survival time, combined into a unified risk score.\nApplied XGBoost, LightGBM, neural networks, feature engineering, and cross-validation to improve predictive performance and fairness.\nAchieved a C-index of 0.6856.',array['XGBoost','LightGBM','Neural Networks','Feature Engineering','Cross-Validation']::text[],null,2),
  ('Car Brand Detection','car-brand-detection','CNN-based classifier for Chevrolet, Ford, and Toyota.','Built an interactive Gradio interface to classify car images and display prediction confidence.',array['Python','TensorFlow/Keras','CNN','OpenCV','NumPy','Gradio']::text[],'https://github.com/MuhammadIqbal009/Car_Brand_Detection',3),
  ('PDF RAG Chatbot','pdf-rag-chatbot','Ask questions against PDF documents using retrieval-augmented generation.','Extracts PDF text, chunks documents, and retrieves relevant content through an interactive Streamlit app.',array['Python','Streamlit','pypdf','RAG']::text[],'https://github.com/MuhammadIqbal009/PDF_RAG_Chatbot',4)
) as seed(title,slug,summary,description,tech_stack,github_url,sort_order)
where not exists (select 1 from public.projects p where p.slug = seed.slug);

update public.projects p
set title = seed.title,
    summary = seed.summary,
    description = seed.description,
    tech_stack = seed.tech_stack,
    github_url = seed.github_url,
    sort_order = seed.sort_order,
    updated_at = now()
from (values
  ('Intario AI','intario-ai','Final Year Project: cross-platform redesign app combining AI and augmented reality.',E'Cross-platform app combining AI interior/exterior redesign with augmented reality.\nIntegrated the Decor8 AI API to generate redesigned rooms from user photos and chosen styles.\nDelivered 15 design features, including room redesign, virtual staging, style transfer, custom prompts, kitchen and bathroom remodelling, and outdoor design.\nBuilt three premium AR experiences with Unity and AR Foundation: wall-colour visualization, wall-decor placement, and interactive 3D furniture.',array['Flutter','Dart','Firebase','Unity','C#','AR Foundation','ARCore','Decor8 AI API']::text[],'https://github.com/MuhammadIqbal009/intario-ai',1),
  ('Equity in Post-HCT Survival Predictions','post-hct-survival','CIBMTR Kaggle competition two-stage survival pipeline; C-index 0.6856.',E'Built a two-stage pipeline: classification predicts event occurrence and regression estimates survival time, combined into a unified risk score.\nApplied XGBoost, LightGBM, neural networks, feature engineering, and cross-validation to improve predictive performance and fairness.\nAchieved a C-index of 0.6856.',array['XGBoost','LightGBM','Neural Networks','Feature Engineering','Cross-Validation']::text[],null,2),
  ('Car Brand Detection','car-brand-detection','CNN-based classifier for Chevrolet, Ford, and Toyota.','Built an interactive Gradio interface to classify car images and display prediction confidence.',array['Python','TensorFlow/Keras','CNN','OpenCV','NumPy','Gradio']::text[],'https://github.com/MuhammadIqbal009/Car_Brand_Detection',3),
  ('PDF RAG Chatbot','pdf-rag-chatbot','Ask questions against PDF documents using retrieval-augmented generation.','Extracts PDF text, chunks documents, and retrieves relevant content through an interactive Streamlit app.',array['Python','Streamlit','pypdf','RAG']::text[],'https://github.com/MuhammadIqbal009/PDF_RAG_Chatbot',4)
) as seed(title,slug,summary,description,tech_stack,github_url,sort_order)
where p.slug = seed.slug;

update public.projects p
set image_path = null
where p.image_path is not null
  and exists (
    select 1
    from public.profiles profile
    where lower(split_part(regexp_replace(p.image_path, '^.*/', ''), '?', 1))
      = lower(split_part(regexp_replace(profile.profile_photo_path, '^.*/', ''), '?', 1))
  );

insert into public.education (title, institution, location, start_year, end_year, board, website, coursework, sort_order)
select seed.title, seed.institution, seed.location, seed.start_year, seed.end_year, seed.board, seed.website, seed.coursework, seed.sort_order
from (values
  ('BS Software Engineering','University of Azad Jammu and Kashmir','Muzaffarabad','2022','2026',null::text,'https://uajk.edu.pk/',array['Programming Fundamentals','OOP','Data Structures and Algorithms','DBMS','Computer Networks','Web Development','Machine Learning','Artificial Intelligence','Computer Vision','Internet of Things','Final Year Project (Intario AI)']::text[],1),
  ('FSc Pre-Engineering','Public School and College','Skardu','2020','2022','FBISE (Federal Board of Intermediate and Secondary Education)','https://www.pscskd.edu.pk/',array[]::text[],2),
  ('Matriculation','Khubaib College','Skardu','2018','2020','FBISE (Federal Board of Intermediate and Secondary Education)','https://khubaibpakistan.org/khubaib-school-and-college-sakardu/',array[]::text[],3)
) as seed(title,institution,location,start_year,end_year,board,website,coursework,sort_order)
where not exists (select 1 from public.education e where e.title = seed.title and e.institution = seed.institution);

update public.education
set website = case
  when title = 'BS Software Engineering' and institution = 'University of Azad Jammu and Kashmir' then 'https://uajk.edu.pk/'
  when title = 'FSc Pre-Engineering' and institution = 'Public School and College' then 'https://www.pscskd.edu.pk/'
  when title = 'Matriculation' and institution = 'Khubaib College' then 'https://khubaibpakistan.org/khubaib-school-and-college-sakardu/'
  else website
end
where (title = 'BS Software Engineering' and institution = 'University of Azad Jammu and Kashmir')
   or (title = 'FSc Pre-Engineering' and institution = 'Public School and College')
   or (title = 'Matriculation' and institution = 'Khubaib College');

update public.experience
set role = 'Intern',
    start_date = 'June 2025',
    end_date = 'August 2025',
    summary = 'Completed an internship focused on practical AI and machine learning.',
    highlights = array['Gained practical exposure to AI and ML concepts and applications.','Explored data preprocessing, basic ML algorithms, and AI-based problem solving.','Developed understanding of intelligent systems, analytical thinking, and emerging AI technologies.','Developed a PDF RAG Chatbot using Python, Streamlit, and pypdf.']
where company = 'AJK IT Board' and role in ('AI Intern', 'Intern');

insert into public.experience (company, role, start_date, end_date, summary, highlights, sort_order)
select 'AJK IT Board', 'Intern', 'June 2025', 'August 2025',
  'Completed an internship focused on practical AI and machine learning.',
  array['Gained practical exposure to AI and ML concepts and applications.','Explored data preprocessing, basic ML algorithms, and AI-based problem solving.','Developed understanding of intelligent systems, analytical thinking, and emerging AI technologies.','Developed a PDF RAG Chatbot using Python, Streamlit, and pypdf.'], 1
where not exists (select 1 from public.experience where company = 'AJK IT Board' and role in ('Intern', 'AI Intern'));

update public.certificates
set title = case title
      when 'Coursera Certificate Advanced Learning Algorithms' then 'Advanced Learning Algorithms'
      when 'Coursera Certificate Supervised Machine Learning' then 'Supervised Machine Learning: Regression and Classification'
      when 'Coursera Certificate AI Developer' then 'Introduction to Generative AI for Developers with Copilot'
      when 'Coursera Python Programing' then 'Programming for Everybody'
      when 'Coursera Certificate Front-End Development' then 'Introduction to Front-End Development'
      else title
    end
where title in (
  'Coursera Certificate Advanced Learning Algorithms',
  'Coursera Certificate Supervised Machine Learning',
  'Coursera Certificate AI Developer',
  'Coursera Python Programing',
  'Coursera Certificate Front-End Development'
);

insert into public.certificates (title, issuer, sort_order)
select seed.title, seed.issuer, seed.sort_order
from (values
  ('Advanced Learning Algorithms','DeepLearning.AI & Stanford University · Coursera',1),
  ('Supervised Machine Learning: Regression and Classification','DeepLearning.AI & Stanford University · Coursera',2),
  ('Introduction to Generative AI for Developers with Copilot','Microsoft · Coursera',3),
  ('Programming for Everybody','University of Michigan · Coursera',4),
  ('Introduction to Front-End Development','Meta · Coursera',5),
  ('AI and Machine Learning Internship Certificate','AJK IT Board',6),
  ('AI Certificate','',7),
  ('Generative AI Certificate','',8),
  ('Prompt AI Certificate','',9),
  ('Coursera Certificate Canva','',10),
  ('Coursera Basic English','',11)
) as seed(title,issuer,sort_order)
where not exists (select 1 from public.certificates c where c.title = seed.title);

update public.experience e
set certificate_id = (
  select c.id
  from public.certificates c
  where c.title ilike '%AI and Machine Learning Internship Certificate%'
  order by c.created_at, c.id
  limit 1
)
where e.company = 'AJK IT Board'
  and e.role ilike '%intern%'
  and exists (
    select 1 from public.certificates c
    where c.title ilike '%AI and Machine Learning Internship Certificate%'
  );
