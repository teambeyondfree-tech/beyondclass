import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, BookOpen } from 'lucide-react'
import { CourseStatusSelect } from './CourseStatusSelect'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft: { label: '초안', color: '#555' },
  upcoming: { label: '모집예정', color: '#888' },
  recruiting: { label: '모집중', color: '#00F5D4' },
  closed: { label: '마감', color: '#FF2D46' },
  ended: { label: '종료', color: '#444' },
}

export default async function AdminCoursesPage() {
  const supabase = await createClient()

  const [{ data: courses }, { data: enrollmentRows }] = await Promise.all([
    supabase
      .from('courses')
      .select(`id, title, slug, category, price, cohort, status, recruit_start, recruit_end, created_at, users!instructor_id(name)`)
      .order('created_at', { ascending: false }) as any,
    supabase.from('enrollments').select('course_id') as any,
  ])

  const countMap: Record<string, number> = {}
  enrollmentRows?.forEach((e: any) => {
    countMap[e.course_id] = (countMap[e.course_id] || 0) + 1
  })

  const activeCount = courses?.filter((c: any) => c.status === 'recruiting').length || 0

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-white">강의 관리</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            전체 {courses?.length || 0}개 · 모집중 {activeCount}개
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-bold text-black text-sm transition-opacity hover:opacity-90"
          style={{ background: 'var(--mint)' }}
        >
          <Plus size={16} /> 강의 등록
        </Link>
      </div>

      {(!courses || courses.length === 0) ? (
        <div className="py-20 text-center rounded-xl border" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          <BookOpen size={40} className="mx-auto mb-4 opacity-30" />
          <p>등록된 강의가 없습니다.</p>
          <Link href="/admin/courses/new" className="inline-block mt-4 px-4 py-2 rounded-lg text-sm font-bold text-black" style={{ background: 'var(--mint)' }}>
            첫 강의 등록하기
          </Link>
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--surface)' }}>
              <tr>
                {['강의명', '강사', '카테고리', '가격', '수강생', '모집기간', '상태'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {courses.map((c: any, i: number) => (
                <tr key={c.id} className="border-t" style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{c.title}</div>
                    <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-muted)' }}>{c.cohort}기 · /{c.slug}</div>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{(c.users as any)?.name || '-'}</td>
                  <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{c.category}</td>
                  <td className="px-4 py-3 font-bold text-white">{Number(c.price).toLocaleString()}원</td>
                  <td className="px-4 py-3">
                    <span className="font-bold" style={{ color: 'var(--mint)' }}>{countMap[c.id] || 0}</span>
                    <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>명</span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {c.recruit_start ? new Date(c.recruit_start).toLocaleDateString('ko-KR') : '-'}
                    {c.recruit_end ? ` ~ ${new Date(c.recruit_end).toLocaleDateString('ko-KR')}` : ''}
                  </td>
                  <td className="px-4 py-3">
                    <CourseStatusSelect courseId={c.id} currentStatus={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
