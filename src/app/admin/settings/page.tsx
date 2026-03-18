'use client'

import { useState } from 'react'
import { createAdminClient } from '@/lib/supabase/server'
import { Save, Eye, EyeOff, CheckCircle, Shield } from 'lucide-react'

export default function AdminSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (newPassword && newPassword !== confirmPassword) {
      setError('새 비밀번호가 일치하지 않습니다.')
      return
    }
    if (newPassword && newPassword.length < 6) {
      setError('비밀번호는 6자 이상이어야 합니다.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newUsername: newUsername || undefined,
          newPassword: newPassword || undefined,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setSuccess(true)
        setCurrentPassword('')
        setNewUsername('')
        setNewPassword('')
        setConfirmPassword('')
      } else {
        setError(data.error || '저장에 실패했습니다.')
      }
    } catch {
      setError('서버 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-xl">
      <div className="flex items-center gap-3 mb-8">
        <Shield size={24} style={{ color: 'var(--mint)' }} />
        <h1 className="text-2xl font-black text-white">관리자 계정 설정</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(255,45,70,0.1)', color: 'var(--red)' }}>
            {error}
          </div>
        )}
        {success && (
          <div className="p-4 rounded-xl text-sm flex items-center gap-2" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>
            <CheckCircle size={16} /> 저장되었습니다.
          </div>
        )}

        {/* 현재 비밀번호 확인 */}
        <div className="p-6 rounded-xl border space-y-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-white text-sm">본인 확인</h2>
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>현재 비밀번호 *</label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full px-4 pr-10 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
                placeholder="현재 비밀번호"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                {showCurrent ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
        </div>

        {/* 변경 내용 */}
        <div className="p-6 rounded-xl border space-y-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-white text-sm">변경할 내용 (빈칸은 유지됩니다)</h2>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>새 아이디</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
              style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              placeholder="변경할 아이디 (비워두면 유지)"
            />
          </div>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>새 비밀번호</label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 pr-10 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
                placeholder="변경할 비밀번호 (비워두면 유지)"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }}>
                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {newPassword && (
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>새 비밀번호 확인</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{
                  background: 'var(--background)',
                  borderColor: confirmPassword && confirmPassword !== newPassword ? 'var(--red)' : 'var(--border)',
                }}
                placeholder="비밀번호 재입력"
              />
              {confirmPassword && confirmPassword !== newPassword && (
                <p className="text-xs mt-1" style={{ color: 'var(--red)' }}>비밀번호가 일치하지 않습니다.</p>
              )}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ background: 'var(--mint)' }}
        >
          <Save size={16} /> {loading ? '저장 중...' : '변경 저장'}
        </button>
      </form>
    </div>
  )
}
