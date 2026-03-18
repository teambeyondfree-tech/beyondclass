import { createAdminClient } from '@/lib/supabase/server'
import { createAdminToken } from '@/lib/adminAuth'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: '아이디와 비밀번호를 입력해주세요.' }, { status: 400 })
    }

    // Supabase admin_config 테이블에서 자격증명 조회
    const supabase = await createAdminClient()
    const { data: configs, error } = await (supabase as any)
      .from('admin_config')
      .select('key, value')
      .in('key', ['username', 'password'])

    if (error || !configs) {
      return NextResponse.json({ error: '관리자 설정을 불러올 수 없습니다.' }, { status: 500 })
    }

    const storedUsername = configs.find((c: any) => c.key === 'username')?.value
    const storedPassword = configs.find((c: any) => c.key === 'password')?.value

    if (!storedUsername || !storedPassword) {
      return NextResponse.json({ error: '관리자 계정이 설정되지 않았습니다.' }, { status: 500 })
    }

    if (username !== storedUsername || password !== storedPassword) {
      return NextResponse.json({ error: '아이디 또는 비밀번호가 올바르지 않습니다.' }, { status: 401 })
    }

    const token = createAdminToken()

    const response = NextResponse.json({ success: true })
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7일
      path: '/',
    })

    return response
  } catch {
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 })
  }
}
