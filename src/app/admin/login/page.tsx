'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (res.ok) {
        router.push('/admin')
        router.refresh()
      } else {
        setError(data.error || '로그인에 실패했습니다.')
      }
    } catch {
      setError('서버 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--background)' }}
    >
      <div className="w-full max-w-sm">
        {/* 로고 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1 text-2xl font-black mb-2">
            <span style={{ color: 'var(--mint)' }}>Beyond</span>
            <span className="text-white">Class</span>
          </div>
          <div className="text-xs px-3 py-1 rounded-full inline-block" style={{ background: 'rgba(255,45,70,0.12)', color: 'var(--red)' }}>
            관리자 전용
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 rounded-2xl border space-y-5"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <h1 className="text-lg font-bold text-white text-center">관리자 로그인</h1>

          {error && (
            <div className="p-3 rounded-lg text-sm text-center" style={{ background: 'rgba(255,45,70,0.1)', color: 'var(--red)' }}>
              {error}
            </div>
          )}

          {/* 아이디 */}
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>아이디</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                className="w-full pl-9 pr-4 py-3 rounded-xl border outline-none text-white text-sm"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
                placeholder="아이디 입력"
              />
            </div>
          </div>

          {/* 비밀번호 */}
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>비밀번호</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full pl-9 pr-10 py-3 rounded-xl border outline-none text-white text-sm"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
                placeholder="비밀번호 입력"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-black text-sm transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: 'var(--mint)' }}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          일반 사용자 로그인은{' '}
          <a href="/login" className="underline" style={{ color: 'var(--mint)' }}>여기</a>
          에서
        </p>
      </div>
    </div>
  )
}
