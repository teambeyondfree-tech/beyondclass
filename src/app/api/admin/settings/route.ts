import { createAdminClient } from '@/lib/supabase/server'
import { verifyAdminToken } from '@/lib/adminAuth'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  // 관리자 토큰 검증
  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { currentPassword, newUsername, newPassword } = await request.json()

  if (!currentPassword) {
    return NextResponse.json({ error: '현재 비밀번호를 입력해주세요.' }, { status: 400 })
  }

  const supabase = await createAdminClient()

  // 현재 비밀번호 확인
  const { data: configs } = await (supabase as any)
    .from('admin_config')
    .select('key, value')
    .in('key', ['username', 'password'])

  const storedPassword = configs?.find((c: any) => c.key === 'password')?.value

  if (currentPassword !== storedPassword) {
    return NextResponse.json({ error: '현재 비밀번호가 올바르지 않습니다.' }, { status: 400 })
  }

  // 업데이트
  const updates: { key: string; value: string }[] = []

  if (newUsername?.trim()) {
    updates.push({ key: 'username', value: newUsername.trim() })
  }
  if (newPassword?.trim()) {
    updates.push({ key: 'password', value: newPassword.trim() })
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: '변경할 내용을 입력해주세요.' }, { status: 400 })
  }

  for (const { key, value } of updates) {
    const { error } = await (supabase as any)
      .from('admin_config')
      .update({ value, updated_at: new Date().toISOString() })
      .eq('key', key)

    if (error) {
      return NextResponse.json({ error: '저장 중 오류가 발생했습니다.' }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true })
}
