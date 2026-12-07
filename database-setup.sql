-- ═══════════════════════════════════════════════
--  TechPath — Database Setup
--  Run this in your Supabase SQL Editor
--  (supabase.com → your project → SQL Editor)
-- ═══════════════════════════════════════════════

-- ── USERS TABLE ──────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  plan VARCHAR(20) DEFAULT 'monthly' CHECK (plan IN ('daily', 'monthly', 'yearly')),
  trial_ends_at TIMESTAMPTZ,
  subscription_active BOOLEAN DEFAULT true,
  subscription_ends_at TIMESTAMPTZ,
  payfast_token VARCHAR(255),
  id_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── ID VERIFICATIONS TABLE ────────────────────
CREATE TABLE IF NOT EXISTS id_verifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  id_number VARCHAR(255) NOT NULL,  -- Encrypt in production!
  id_type VARCHAR(50) NOT NULL,
  document_path TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT
);

-- ── COURSES TABLE ─────────────────────────────
CREATE TABLE IF NOT EXISTS courses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  icon VARCHAR(10),
  level VARCHAR(20) CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  tag VARCHAR(50),
  lesson_count INT DEFAULT 0,
  duration VARCHAR(50),
  thumbnail_color TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── LESSONS TABLE ─────────────────────────────
CREATE TABLE IF NOT EXISTS lessons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,              -- HTML content of the lesson
  duration_minutes INT,
  order_index INT,
  is_free BOOLEAN DEFAULT false,  -- Preview lessons
  quiz_question TEXT,
  quiz_options JSONB,        -- ["option1","option2","option3","option4"]
  quiz_correct_index INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── USER PROGRESS TABLE ───────────────────────
CREATE TABLE IF NOT EXISTS user_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  last_lesson_id UUID REFERENCES lessons(id),
  completed_lessons INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, course_id)
);

-- ── COMPLETED LESSONS TABLE ───────────────────
CREATE TABLE IF NOT EXISTS completed_lessons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- ── PAYMENTS TABLE ────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  plan VARCHAR(20),
  payfast_token VARCHAR(255),
  payment_id VARCHAR(255),
  status VARCHAR(20) DEFAULT 'pending',
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── ROW LEVEL SECURITY ────────────────────────
-- Users can only see their own data

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE id_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE completed_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Courses are public (all logged-in users can see them)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own data" ON users FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "Users read own progress" ON user_progress FOR ALL USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users read own payments" ON payments FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Courses are readable" ON courses FOR SELECT USING (true);
CREATE POLICY "Lessons are readable" ON lessons FOR SELECT USING (true);

-- ── SEED SAMPLE COURSES ───────────────────────
INSERT INTO courses (title, description, icon, level, tag, lesson_count, duration, thumbnail_color)
VALUES
  ('Networking Fundamentals', 'Master TCP/IP, DNS, DHCP, subnetting and routing from the ground up.', '🌐', 'beginner', 'networking', 12, '8h 30m', 'linear-gradient(135deg,#0A1628,#1a2a4a)'),
  ('Cybersecurity Essentials', 'Learn threat analysis, ethical hacking basics, and how to protect systems.', '🔐', 'intermediate', 'security', 16, '12h', 'linear-gradient(135deg,#1a0a2e,#2d1155)'),
  ('AWS Cloud Practitioner', 'Pass the AWS CCP exam. Covers core services, pricing, and cloud concepts.', '☁️', 'beginner', 'cloud', 20, '15h', 'linear-gradient(135deg,#0f1e2e,#1a3550)'),
  ('Linux Command Line Mastery', 'Become fluent in Bash, file systems, process management and shell scripting.', '🐧', 'beginner', 'linux', 14, '10h', 'linear-gradient(135deg,#0a1a0a,#1a3a1a)'),
  ('Python for IT Automation', 'Automate repetitive IT tasks using Python. Includes real sysadmin scripts.', '🐍', 'intermediate', 'coding', 18, '14h', 'linear-gradient(135deg,#1a1500,#3a3000)'),
  ('CompTIA Security+ Prep', 'Comprehensive exam prep for SY0-701. Practice questions and study materials.', '🛡️', 'advanced', 'security', 24, '20h', 'linear-gradient(135deg,#1a0a0a,#3a1515)');
