import { createClient } from '@/lib/supabase/server'
import { Users, BookOpen, CheckCircle } from 'lucide-react'

export default async function AdminStudentsPage() {
  const supabase = await createClient()

  const { data: enrollments } = await supabase
    .from('enrollments')
    .select(`
      id, progress, enrolled_at, completed_at,
      users!inner(id, name, email, phone),
      courses!inner(id, title, category, cohort),
      payments(amount, method, paid_at)
    `)
    .order('enrolled_at', { ascending: false }) as any

  const uniqueStudents = new Set(enrollments?.map((e: any) => e.users?.id)).size
  const completed = enrollments?.filter((e: any) => e.completed_at).length || 0

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">수강생 관리</h1>

      {/* 통계 */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: '전체 수강 신청', value: `${enrollments?.length || 0}건`, icon: <BookOpen size={20} /> },
          { label: '수강생 수', value: `${uniqueStudents}명`, icon: <Users size={20} /> },
          { label: '수료 완료', value: `${completed}건`, icon: <CheckCircle size={20} /> },
        ].map((s) => (
          <div key={s.label} className="p-5 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 mb-3" style={{ color: 'var(--mint)' }}>{s.icon}</div>
            <div className="text-2xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 수강 신청 목록 */}
      <h2 className="text-lg font-bold text-white mb-4">수강 신청 목록</h2>
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
        <table className="w-full text-sm">
          <thead style={{ background: 'var(--surface)' }}>
            <tr>
              {['수강생', '연락처', '강의', '결제금액', '수강신청일', '진도율', '상태'].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {enrollments?.map((e: any, i: number) => (
              <tr key={e.id} className="border-t" style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{e.users?.name || '-'}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.users?.email}</div>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-muted)' }}>{e.users?.phone || '-'}</td>
                <td className="px-4 py-3">
                  <div className="text-white">{e.courses?.title}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.courses?.category} · {e.courses?.cohort}기</div>
                </td>
                <td className="px-4 py-3 font-bold" style={{ color: 'var(--mint)' }}>
                  {e.payments?.[0]?.amount != null
                    ? `${Number(e.payments[0].amount).toLocaleString()}원`
                    : '-'}
                </td>
                <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                  {new Date(e.enrolled_at).toLocaleDateString('ko-KR')}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 rounded-full" style={{ background: 'var(--border)' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${e.progress}%`, background: 'var(--mint)' }} />
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {e.completed_at ? (
                    <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>수료</span>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>수강중</span>
                  )}
                </td>
              </tr>
            ))}
            {(!enrollments || enrollments.length === 0) && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center" style={{ color: 'var(--text-muted)' }}>
                  수강 신청 내역이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
