import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { PlayCircle, Clock, CheckCircle } from 'lucide-react'

export default async function StudentDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: enrollments } = await supabase
    .from('enrollments')
    .select(`*, courses(id, title, thumbnail_url, category)`)
    .eq('user_id', user.id)
    .order('enrolled_at', { ascending: false }) as any

  const stats = {
    total: enrollments?.length || 0,
    inProgress: enrollments?.filter((e: any) => e.progress > 0 && e.progress < 100).length || 0,
    completed: enrollments?.filter((e: any) => e.progress === 100).length || 0,
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">대시보드</h1>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: '전체 강의', value: stats.total, icon: <PlayCircle size={20} /> },
          { label: '수강중', value: stats.inProgress, icon: <Clock size={20} /> },
          { label: '완료', value: stats.completed, icon: <CheckCircle size={20} /> },
        ].map((s) => (
          <div key={s.label} className="p-5 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--mint)' }}>{s.icon}</div>
            <div className="text-3xl font-black text-white">{s.value}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 내 강의 목록 */}
      <h2 className="text-lg font-bold text-white mb-4">내 강의</h2>
      {!enrollments || enrollments.length === 0 ? (
        <div className="text-center py-16 rounded-xl border" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          <p className="mb-4">수강중인 강의가 없습니다.</p>
          <Link href="/courses" className="px-6 py-3 rounded-xl font-bold text-black" style={{ background: 'var(--mint)' }}>강의 둘러보기</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((e: any) => (
            <div key={e.id} className="flex items-center gap-4 p-4 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0" style={{ background: 'var(--surface-2)' }}>
                {e.courses?.thumbnail_url ? (
                  <img src={e.courses.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs font-bold" style={{ color: 'var(--mint)' }}>BC</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-white truncate">{e.courses?.title}</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{e.courses?.category}</div>
                {/* 진도율 바 */}
                <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${e.progress}%`, background: 'var(--mint)' }} />
                </div>
                <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{e.progress}% 완료</div>
              </div>
              <Link
                href={`/student/courses/${e.course_id}`}
                className="px-4 py-2 rounded-lg text-sm font-medium text-black flex-shrink-0"
                style={{ background: 'var(--mint)' }}
              >
                {e.progress > 0 ? '이어보기' : '시작하기'}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
