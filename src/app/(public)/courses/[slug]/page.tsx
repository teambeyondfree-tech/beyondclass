import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Script from 'next/script'
import Link from 'next/link'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const supabase = await createClient()
  const { slug } = await params
  const { data: course } = await supabase.from('courses').select('title, description').eq('slug', slug).single() as any

  if (!course) return {}
  return {
    title: `${course.title} | 비욘드클래스`,
    description: course.description || '',
  }
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const supabase = await createClient()
  const { slug } = await params

  const { data: course } = await supabase
    .from('courses')
    .select(`*, users!instructor_id(name, avatar_url)`)
    .eq('slug', slug)
    .neq('status', 'draft')
    .single() as any

  if (!course) notFound()

  return (
    <>
      {/* head 스크립트 삽입 (Meta 픽셀 등) */}
      {course.head_scripts && (
        <Script id="course-head-scripts" strategy="afterInteractive">
          {course.head_scripts}
        </Script>
      )}

      {/* 상세페이지 HTML 렌더링 */}
      {course.detail_html ? (
        <div
          dangerouslySetInnerHTML={{ __html: course.detail_html }}
        />
      ) : (
        // fallback: 기본 상세 레이아웃
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="mb-6">
            <span className="text-xs px-2 py-1 rounded" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>{course.category}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-4">{course.title}</h1>
          <p className="text-lg mb-8" style={{ color: 'var(--text-muted)' }}>{course.description}</p>

          <div className="p-6 rounded-2xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-3xl font-black text-white">{course.price.toLocaleString()}원</div>
                {course.installment_months > 0 && (
                  <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                    월 {Math.ceil(course.price / course.installment_months).toLocaleString()}원 ({course.installment_months}개월 할부)
                  </div>
                )}
              </div>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{(course as any).users?.name} 강사</div>
            </div>
            <Link href={`/payment/${course.id}`} className="block w-full py-4 rounded-xl font-bold text-black text-lg text-center glow-mint" style={{ background: 'var(--mint)' }}>
              지금 수강 신청
            </Link>
          </div>
        </div>
      )}
    </>
  )
}
