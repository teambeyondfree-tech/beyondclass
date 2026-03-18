'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save } from 'lucide-react'

const CATEGORIES = ['재테크', '이커머스', '마케팅', 'AI', '콘텐츠', '기타']

export default function NewCoursePage() {
  const router = useRouter()
  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: '재테크',
    price: '',
    description: '',
    cohort: '1',
    installment_months: '0',
    cash_discount: '0',
    status: 'draft',
    thumbnail_url: '',
    recruit_start: '',
    recruit_end: '',
    detail_html: '',
    head_scripts: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function handleTitleChange(value: string) {
    const slug = value
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
    setForm((f) => ({ ...f, title: value, slug }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (res.ok) {
        router.push('/admin/courses')
      } else {
        setError(data.error || '오류가 발생했습니다.')
      }
    } catch {
      setError('서버 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/courses" className="flex items-center gap-2 text-sm transition-opacity hover:opacity-70" style={{ color: 'var(--text-muted)' }}>
          <ArrowLeft size={16} /> 목록으로
        </Link>
        <h1 className="text-2xl font-black text-white">강의 등록</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 rounded-xl text-sm" style={{ background: 'rgba(255,45,70,0.1)', color: 'var(--red)' }}>
            {error}
          </div>
        )}

        {/* 기본 정보 */}
        <div className="p-6 rounded-xl border space-y-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-white">기본 정보</h2>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>강의명 *</label>
            <input
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              required
              placeholder="예: AI 자동화 마스터 클래스"
              className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
              style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
            />
          </div>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>슬러그 (URL) *</label>
            <div className="flex items-center gap-2">
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>/courses/</span>
              <input
                value={form.slug}
                onChange={(e) => set('slug', e.target.value)}
                required
                placeholder="ai-automation"
                className="flex-1 px-4 py-2.5 rounded-lg border outline-none text-white font-mono text-sm"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>카테고리 *</label>
              <select
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>기수</label>
              <input
                type="number"
                min="1"
                value={form.cohort}
                onChange={(e) => set('cohort', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>설명</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              placeholder="강의 간단 소개"
              className="w-full px-4 py-2.5 rounded-lg border outline-none text-white resize-none"
              style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
            />
          </div>
        </div>

        {/* 가격 */}
        <div className="p-6 rounded-xl border space-y-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-white">가격 설정</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>가격 (원) *</label>
              <input
                type="number"
                min="0"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                required
                placeholder="990000"
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>할부 개월수</label>
              <input
                type="number"
                min="0"
                value={form.installment_months}
                onChange={(e) => set('installment_months', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>현금 할인 (원)</label>
              <input
                type="number"
                min="0"
                value={form.cash_discount}
                onChange={(e) => set('cash_discount', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
          </div>
        </div>

        {/* 모집 설정 */}
        <div className="p-6 rounded-xl border space-y-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="font-bold text-white">모집 설정</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>상태</label>
              <select
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              >
                <option value="draft">초안 (비공개)</option>
                <option value="upcoming">모집예정</option>
                <option value="recruiting">모집중</option>
                <option value="closed">마감</option>
                <option value="ended">종료</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>썸네일 URL</label>
              <input
                value={form.thumbnail_url}
                onChange={(e) => set('thumbnail_url', e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>모집 시작일</label>
              <input
                type="date"
                value={form.recruit_start}
                onChange={(e) => set('recruit_start', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>모집 종료일</label>
              <input
                type="date"
                value={form.recruit_end}
                onChange={(e) => set('recruit_end', e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border outline-none text-white"
                style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
              />
            </div>
          </div>
        </div>

        {/* 상세 HTML */}
        <div className="p-6 rounded-xl border space-y-3" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div>
            <h2 className="font-bold text-white">상세 페이지 HTML</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              HTML을 붙여넣으면 강의 상세 페이지에 그대로 렌더링됩니다. 비워두면 기본 레이아웃이 표시됩니다.
            </p>
          </div>
          <textarea
            value={form.detail_html}
            onChange={(e) => set('detail_html', e.target.value)}
            rows={8}
            placeholder="<div class='course-detail'>강의 소개 내용...</div>"
            className="w-full px-4 py-2.5 rounded-lg border outline-none text-white resize-y font-mono text-xs"
            style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
          />
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Head 스크립트 (Meta 픽셀, GTM 등)
            </label>
            <textarea
              value={form.head_scripts}
              onChange={(e) => set('head_scripts', e.target.value)}
              rows={3}
              placeholder="<!-- Meta Pixel 등 트래킹 코드 -->"
              className="w-full px-4 py-2.5 rounded-lg border outline-none text-white resize-none font-mono text-xs"
              style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link
            href="/admin/courses"
            className="px-6 py-3 rounded-xl text-sm font-bold border transition-opacity hover:opacity-70"
            style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}
          >
            취소
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ background: 'var(--mint)' }}
          >
            <Save size={16} /> {loading ? '저장 중...' : '강의 저장'}
          </button>
        </div>
      </form>
    </div>
  )
}
