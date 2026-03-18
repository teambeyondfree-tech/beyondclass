-- ============================================
-- 비욘드클래스 DB 스키마
-- Supabase SQL Editor에 그대로 붙여넣기
-- ============================================

-- ENUM 타입 생성
CREATE TYPE user_role AS ENUM ('student', 'instructor', 'admin');
CREATE TYPE course_status AS ENUM ('draft', 'upcoming', 'recruiting', 'closed', 'ended');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded', 'failed');
CREATE TYPE settlement_status AS ENUM ('pending', 'completed');
CREATE TYPE application_status AS ENUM ('pending', 'reviewing', 'approved', 'rejected');

-- ============================================
-- 1. users (Supabase Auth와 연동)
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  role user_role NOT NULL DEFAULT 'student',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 신규 Auth 유저 가입 시 자동으로 users 테이블에 삽입
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 2. courses
-- ============================================
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT '기타',
  price INTEGER NOT NULL DEFAULT 0,
  installment_months INTEGER NOT NULL DEFAULT 12,
  cash_discount INTEGER NOT NULL DEFAULT 0,
  cohort INTEGER NOT NULL DEFAULT 1,
  status course_status NOT NULL DEFAULT 'draft',
  thumbnail_url TEXT,
  detail_html TEXT,
  head_scripts TEXT,
  recruit_start TIMESTAMPTZ,
  recruit_end TIMESTAMPTZ,
  commission_rate DECIMAL(3,2) NOT NULL DEFAULT 0.60,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 3. sections (커리큘럼 섹션)
-- ============================================
CREATE TABLE sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ============================================
-- 4. lessons (레슨/영상)
-- ============================================
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  video_url TEXT,
  video_storage_id TEXT,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_free BOOLEAN NOT NULL DEFAULT FALSE
);

-- ============================================
-- 5. enrollments (수강 등록)
-- ============================================
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  payment_id UUID,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  current_lesson_id UUID REFERENCES lessons(id),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, course_id)
);

-- ============================================
-- 6. lesson_progress (레슨별 진도)
-- ============================================
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  watched_seconds INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_position INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, lesson_id)
);

-- ============================================
-- 7. payments (결제)
-- ============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  course_id UUID NOT NULL REFERENCES courses(id),
  amount INTEGER NOT NULL,
  method TEXT NOT NULL,
  toss_payment_key TEXT,
  status payment_status NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  refund_reason TEXT
);

-- enrollments의 payment_id FK 연결
ALTER TABLE enrollments ADD CONSTRAINT fk_payment FOREIGN KEY (payment_id) REFERENCES payments(id);

-- ============================================
-- 8. settlements (정산 기록 — 수동)
-- ============================================
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID NOT NULL REFERENCES users(id),
  course_id UUID REFERENCES courses(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_revenue INTEGER NOT NULL DEFAULT 0,
  commission_amount INTEGER NOT NULL DEFAULT 0,
  status settlement_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  completed_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 9. instructor_applications (강사 지원)
-- ============================================
CREATE TABLE instructor_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  sns_url TEXT,
  follower_count INTEGER,
  expertise TEXT,
  content_url TEXT,
  topic TEXT,
  target_audience TEXT,
  expected_price TEXT,
  status application_status NOT NULL DEFAULT 'pending',
  reviewer_notes TEXT,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- RLS (Row Level Security) 정책
-- ============================================

-- users 테이블
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 프로필 조회" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "본인 프로필 수정" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "관리자 전체 조회" ON users FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- courses 테이블 (공개 읽기)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "강의 공개 조회" ON courses FOR SELECT USING (status != 'draft');
CREATE POLICY "관리자 전체 접근" ON courses FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- enrollments 테이블
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 수강 조회" ON enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "관리자 전체 접근" ON enrollments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- lesson_progress 테이블
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 진도 접근" ON lesson_progress FOR ALL USING (auth.uid() = user_id);

-- payments 테이블
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "본인 결제 조회" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "관리자 전체 접근" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- sections, lessons (공개 읽기)
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "섹션 공개 조회" ON sections FOR SELECT USING (true);
CREATE POLICY "관리자 섹션 접근" ON sections FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "레슨 공개 조회" ON lessons FOR SELECT USING (true);
CREATE POLICY "관리자 레슨 접근" ON lessons FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- instructor_applications
ALTER TABLE instructor_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "누구나 지원 가능" ON instructor_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "관리자 지원 관리" ON instructor_applications FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- settlements
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "관리자 정산 접근" ON settlements FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================
-- 인덱스
-- ============================================
CREATE INDEX idx_courses_slug ON courses(slug);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_lesson_progress_user ON lesson_progress(user_id);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
