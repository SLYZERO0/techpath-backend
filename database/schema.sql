-- ═══════════════════════════════════════════
--  TechPath Database Schema
--  Paste this into Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════

-- USERS TABLE
create table users (
  id              uuid default gen_random_uuid() primary key,
  name            text not null,
  email           text unique not null,
  phone           text,
  password        text not null,
  plan            text check (plan in ('daily', 'monthly', 'yearly')),
  plan_price      integer,
  is_verified     boolean default false,
  is_subscribed   boolean default false,
  trial_ends      timestamptz,
  subscription_ends timestamptz,
  created_at      timestamptz default now()
);

-- ID VERIFICATIONS TABLE
create table id_verifications (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references users(id) on delete cascade,
  id_number       text not null,
  id_type         text not null,
  document_path   text,
  status          text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_at    timestamptz default now()
);

-- COURSES TABLE
create table courses (
  id              uuid default gen_random_uuid() primary key,
  title           text not null,
  description     text,
  icon            text,
  level           text check (level in ('beginner', 'intermediate', 'advanced')),
  tag             text,
  lesson_count    integer default 0,
  duration        text,
  created_at      timestamptz default now()
);

-- LESSONS TABLE
create table lessons (
  id              uuid default gen_random_uuid() primary key,
  course_id       uuid references courses(id) on delete cascade,
  title           text not null,
  content         text,
  order_index     integer not null,
  duration_mins   integer,
  quiz_question   text,
  quiz_options    jsonb,
  quiz_answer     integer,
  created_at      timestamptz default now()
);

-- PROGRESS TABLE
create table progress (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references users(id) on delete cascade,
  course_id       uuid references courses(id),
  lesson_id       uuid references lessons(id),
  completed       boolean default false,
  updated_at      timestamptz default now(),
  unique(user_id, lesson_id)
);

-- PAYMENTS TABLE
create table payments (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references users(id),
  payfast_id      text,
  amount          numeric(10,2),
  status          text,
  paid_at         timestamptz default now()
);

-- ── ROW LEVEL SECURITY ──────────────────────────
-- Users can only read their own data
alter table users enable row level security;
alter table id_verifications enable row level security;
alter table progress enable row level security;
alter table payments enable row level security;

-- Public can read courses
alter table courses enable row level security;
alter table lessons enable row level security;

create policy "Users can read own profile"
  on users for select using (auth.uid() = id);

create policy "Users can update own profile"
  on users for update using (auth.uid() = id);

create policy "Users can read own progress"
  on progress for all using (auth.uid() = user_id);

create policy "Users can read own payments"
  on payments for select using (auth.uid() = user_id);

create policy "Anyone can read courses"
  on courses for select using (true);

create policy "Anyone can read lessons"
  on lessons for select using (true);

-- ── SAMPLE COURSE DATA ───────────────────────────
insert into courses (title, description, icon, level, tag, lesson_count, duration) values
('Networking Fundamentals', 'Master TCP/IP, DNS, DHCP, subnetting from the ground up.', '🌐', 'beginner', 'networking', 12, '8h 30m'),
('Cybersecurity Essentials', 'Threat analysis, ethical hacking basics, and system protection.', '🔐', 'intermediate', 'security', 16, '12h'),
('AWS Cloud Practitioner', 'Pass the AWS CCP exam. Core services, pricing, cloud concepts.', '☁️', 'beginner', 'cloud', 20, '15h'),
('Linux Command Line Mastery', 'Bash, file systems, process management and shell scripting.', '🐧', 'beginner', 'linux', 14, '10h'),
('Python for IT Automation', 'Automate repetitive IT tasks. Includes real sysadmin scripts.', '🐍', 'intermediate', 'coding', 18, '14h'),
('CompTIA Security+ Prep', 'Full exam prep for SY0-701. Practice questions & materials.', '🛡️', 'advanced', 'security', 24, '20h');
