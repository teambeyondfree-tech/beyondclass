-- 관리자 인증 전용 테이블 (일반 사용자와 완전 분리)
-- Supabase SQL Editor에서 실행하세요

CREATE TABLE IF NOT EXISTS admin_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 초기 관리자 계정 설정 (admin / Qldysemvmfl1!)
INSERT INTO admin_config (key, value) VALUES
  ('username', 'admin'),
  ('password', 'Qldysemvmfl1!')
ON CONFLICT (key) DO NOTHING;

-- RLS 활성화 (공개 접근 완전 차단 — 서버에서 service role key로만 접근)
ALTER TABLE admin_config ENABLE ROW LEVEL SECURITY;
-- 모든 접근 거부 (서비스 롤만 접근 가능)
-- policy 없음 = 모두 차단
