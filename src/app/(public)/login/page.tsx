'use client'

import { Suspense, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') || '/student/dashboard'

  const supabase = createClient()

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
      }
      router.push(redirectTo)
      router.refresh()
    } catch (e: any) {
      setError(e.message || '오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const handleKakaoLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}` },
    })
  }

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${redirectTo}` },
    })
  }

  const inputClass = "w-full px-4 py-3 rounded-xl border text-white placeholder-gray-600 focus:outline-none transition-colors"
  const inputStyle = { background: 'var(--surface-2)', borderColor: 'var(--border)' }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-1 mb-6">
            <span className="text-2xl font-bold" style={{ color: 'var(--mint)' }}>Beyond</span>
            <span className="text-2xl font-bold text-white">Class</span>
          </Link>
          <h1 className="text-2xl font-black text-white">{mode === 'login' ? '로그인' : '회원가입'}</h1>
        </div>

        <div className="p-8 rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <button
            onClick={handleKakaoLogin}
            className="w-full py-3 rounded-xl font-bold mb-3 text-black flex items-center justify-center gap-2"
            style={{ background: '#FEE500' }}
          >
            카카오로 시작하기
          </button>
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 rounded-xl font-bold mb-6 border flex items-center justify-center gap-2"
            style={{ background: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            Google로 시작하기
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>또는 이메일로</span>
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <input type="email" placeholder="이메일" className={inputClass} style={inputStyle} value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="비밀번호" className={inputClass} style={inputStyle} value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="text-sm" style={{ color: 'var(--red)' }}>{error}</p>}
            <button type="submit" className="w-full py-3 rounded-xl font-bold text-black disabled:opacity-50" style={{ background: 'var(--mint)' }} disabled={loading}>
              {loading ? '처리중...' : mode === 'login' ? '로그인' : '회원가입'}
            </button>
          </form>

          <p className="text-center text-sm mt-4" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login' ? '계정이 없으신가요?' : '이미 계정이 있으신가요?'}{' '}
            <button className="font-medium" style={{ color: 'var(--mint)' }} onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? '회원가입' : '로그인'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div style={{ color: 'var(--text-muted)' }}>로딩중...</div></div>}>
      <LoginForm />
    </Suspense>
  )
}
