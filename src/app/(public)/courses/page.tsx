import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Filter } from 'lucide-react'

const CATEGORIES = ['전체', '재테크', '이커머스', '마케팅', 'AI', '콘텐츠']

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  upcoming: { label: '모집예정', color: '#8888a0' },
  recruiting: { label: '모집중', color: '#00F5D4' },
  closed: { label: '마감', color: '#FF2D46' },
  ended: { label: '종료', color: '#555566' },
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; status?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams
  const category = params.category || '전체'
  const status = params.status || ''

  let query = supabase
    .from('courses')
    .select(`*, users!instructor_id(name)`)
    .neq('status', 'draft')
    .order('created_at', { ascending: false })

  if (category !== '전체') {
    query = query.eq('category', category)
  }
  if (status) {
    query = query.eq('status', status)
  }

  const { data: courses } = await query

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-white mb-2">강의 목록</h1>
        <p style={{ color: 'var(--text-muted)' }}>비욘드클래스 강사들의 검증된 강의</p>
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/courses?category=${cat}${status ? `&status=${status}` : ''}`}
            className="px-4 py-2 rounded-full text-sm font-medium border transition-all"
            style={{
              background: category === cat ? 'var(--mint)' : 'var(--surface)',
              color: category === cat ? '#000' : 'var(--text-muted)',
              borderColor: category === cat ? 'var(--mint)' : 'var(--border)',
            }}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* 강의 그리드 */}
      {!courses || courses.length === 0 ? (
        <div className="text-center py-20" style={{ color: 'var(--text-muted)' }}>
          <p className="text-lg">현재 강의가 없습니다.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course: any) => {
            const statusInfo = STATUS_LABEL[course.status] || { label: course.status, color: '#888' }
            return (
              <Link key={course.id} href={`/courses/${course.slug}`} className="group rounded-2xl border overflow-hidden transition-all hover:border-current" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                {/* 썸네일 */}
                <div className="aspect-video relative overflow-hidden" style={{ background: 'var(--surface-2)' }}>
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-black opacity-20" style={{ color: 'var(--mint)' }}>BC</div>
                  )}
                  {/* 상태 뱃지 */}
                  <div className="absolute top-3 left-3 px-2 py-1 rounded-md text-xs font-bold" style={{ background: 'rgba(0,0,0,0.7)', color: statusInfo.color }}>
                    {statusInfo.label}
                  </div>
                </div>

                {/* 정보 */}
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>{course.category}</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{(course as any).users?.name}</span>
                  </div>
                  <h3 className="font-bold text-white mb-3 line-clamp-2 group-hover:text-current transition-colors" style={{ color: 'inherit' }}>{course.title}</h3>
                  <div className="flex items-center justify-between">
                    <span className="font-black text-lg text-white">{course.price.toLocaleString()}원</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{course.cohort}기</span>
                  </div>
                  {course.installment_months > 0 && (
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      월 {Math.ceil(course.price / course.installment_months).toLocaleString()}원 ({course.installment_months}개월 할부)
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
