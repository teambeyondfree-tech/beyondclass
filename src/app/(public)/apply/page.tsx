'use client'

import { useState } from 'react'
import { ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react'

type FormData = {
  // Step 1
  name: string
  email: string
  phone: string
  // Step 2
  sns_url: string
  follower_count: string
  expertise: string
  content_url: string
  // Step 3
  topic: string
  target_audience: string
  expected_price: string
}

const INITIAL: FormData = {
  name: '', email: '', phone: '',
  sns_url: '', follower_count: '', expertise: '', content_url: '',
  topic: '', target_audience: '', expected_price: '',
}

export default function ApplyPage() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormData>(INITIAL)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const set = (k: keyof FormData, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, follower_count: Number(form.follower_count) || null }),
      })
      if (!res.ok) throw new Error('제출 실패')
      setDone(true)
    } catch (e) {
      setError('제출 중 오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle size={64} className="mx-auto mb-6" style={{ color: 'var(--mint)' }} />
          <h2 className="text-3xl font-black text-white mb-4">지원 완료!</h2>
          <p className="mb-2" style={{ color: 'var(--text-muted)' }}>지원서가 접수되었습니다.</p>
          <p style={{ color: 'var(--text-muted)' }}>영업일 기준 3~5일 내에 이메일로 연락드리겠습니다.</p>
        </div>
      </div>
    )
  }

  const inputClass = "w-full px-4 py-3 rounded-xl border text-white placeholder-gray-600 focus:outline-none focus:border-current transition-colors"
  const inputStyle = { background: 'var(--surface-2)', borderColor: 'var(--border)', caretColor: 'var(--mint)' }
  const labelClass = "block text-sm font-medium text-white mb-2"

  return (
    <div className="min-h-screen py-20 px-4">
      <div className="max-w-xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black text-white mb-2">강사 지원하기</h1>
          <p style={{ color: 'var(--text-muted)' }}>BF그룹과 함께 강의를 런칭하세요</p>
        </div>

        {/* 스텝 인디케이터 */}
        <div className="flex items-center gap-2 mb-10">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all"
                style={{
                  background: step >= s ? 'var(--mint)' : 'var(--surface-2)',
                  color: step >= s ? '#000' : 'var(--text-muted)',
                }}>
                {s}
              </div>
              {s < 3 && <div className="flex-1 h-px" style={{ background: step > s ? 'var(--mint)' : 'var(--border)' }} />}
            </div>
          ))}
        </div>

        <div className="p-8 rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          {/* STEP 1: 기본정보 */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-6">기본 정보</h2>
              <div>
                <label className={labelClass}>이름 *</label>
                <input className={inputClass} style={inputStyle} placeholder="홍길동" value={form.name} onChange={(e) => set('name', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>이메일 *</label>
                <input type="email" className={inputClass} style={inputStyle} placeholder="example@email.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>전화번호 *</label>
                <input type="tel" className={inputClass} style={inputStyle} placeholder="010-0000-0000" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
              </div>
              <button
                className="w-full py-4 rounded-xl font-bold text-black mt-4 flex items-center justify-center gap-2 disabled:opacity-50"
                style={{ background: 'var(--mint)' }}
                disabled={!form.name || !form.email || !form.phone}
                onClick={() => setStep(2)}
              >
                다음 <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* STEP 2: 전문성 */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-6">전문성 정보</h2>
              <div>
                <label className={labelClass}>대표 SNS URL *</label>
                <input className={inputClass} style={inputStyle} placeholder="https://instagram.com/..." value={form.sns_url} onChange={(e) => set('sns_url', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>팔로워 수</label>
                <input type="number" className={inputClass} style={inputStyle} placeholder="10000" value={form.follower_count} onChange={(e) => set('follower_count', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>전문 분야 *</label>
                <input className={inputClass} style={inputStyle} placeholder="예: 이커머스, 재테크, AI 자동화" value={form.expertise} onChange={(e) => set('expertise', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>기존 콘텐츠 URL</label>
                <input className={inputClass} style={inputStyle} placeholder="유튜브, 블로그 등" value={form.content_url} onChange={(e) => set('content_url', e.target.value)} />
              </div>
              <div className="flex gap-3">
                <button className="flex-1 py-4 rounded-xl font-bold border flex items-center justify-center gap-2" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }} onClick={() => setStep(1)}>
                  <ArrowLeft size={18} /> 이전
                </button>
                <button
                  className="flex-1 py-4 rounded-xl font-bold text-black flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ background: 'var(--mint)' }}
                  disabled={!form.sns_url || !form.expertise}
                  onClick={() => setStep(3)}
                >
                  다음 <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: 강의 구상 */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-white mb-6">강의 구상 (선택)</h2>
              <div>
                <label className={labelClass}>희망 강의 주제</label>
                <textarea className={inputClass} style={{ ...inputStyle, resize: 'vertical', minHeight: 80 }} placeholder="어떤 강의를 만들고 싶으신가요?" value={form.topic} onChange={(e) => set('topic', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>타겟 수강생</label>
                <input className={inputClass} style={inputStyle} placeholder="예: 직장인, 대학생, 창업자" value={form.target_audience} onChange={(e) => set('target_audience', e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>예상 가격대</label>
                <input className={inputClass} style={inputStyle} placeholder="예: 100~200만원" value={form.expected_price} onChange={(e) => set('expected_price', e.target.value)} />
              </div>
              {error && <p className="text-sm" style={{ color: 'var(--red)' }}>{error}</p>}
              <div className="flex gap-3">
                <button className="flex-1 py-4 rounded-xl font-bold border flex items-center justify-center gap-2" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }} onClick={() => setStep(2)}>
                  <ArrowLeft size={18} /> 이전
                </button>
                <button
                  className="flex-1 py-4 rounded-xl font-bold text-black flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ background: 'var(--mint)' }}
                  disabled={loading}
                  onClick={handleSubmit}
                >
                  {loading ? '제출 중...' : '지원서 제출'} {!loading && <ArrowRight size={18} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
