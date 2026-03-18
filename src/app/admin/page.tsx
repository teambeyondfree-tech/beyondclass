import { createClient } from '@/lib/supabase/server'
import { TrendingUp, Users, BookOpen, AlertCircle } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // 병렬 쿼리
  const [
    { count: totalStudents },
    { count: totalCourses },
    { data: recentPayments },
    { count: pendingApplications },
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student'),
    supabase.from('courses').select('*', { count: 'exact', head: true }).neq('status', 'draft'),
    supabase.from('payments').select('*, users(name, email), courses(title)').eq('status', 'paid').order('paid_at', { ascending: false }).limit(10),
    supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  // 이번 달 매출
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const { data: monthPayments } = await supabase
    .from('payments')
    .select('amount')
    .eq('status', 'paid')
    .gte('paid_at', startOfMonth.toISOString()) as any

  const monthRevenue = (monthPayments as any[])?.reduce((sum: number, p: any) => sum + p.amount, 0) || 0

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">관리자 대시보드</h1>

      {/* 통계 카드 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: '이번 달 매출', value: `${monthRevenue.toLocaleString()}원`, icon: <TrendingUp size={20} />, color: 'var(--mint)' },
          { label: '전체 수강생', value: `${totalStudents || 0}명`, icon: <Users size={20} />, color: 'var(--mint)' },
          { label: '활성 강의', value: `${totalCourses || 0}개`, icon: <BookOpen size={20} />, color: 'var(--mint)' },
          { label: '심사 대기', value: `${pendingApplications || 0}건`, icon: <AlertCircle size={20} />, color: pendingApplications ? 'var(--red)' : 'var(--mint)' },
        ].map((s) => (
          <div key={s.label} className="p-5 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 mb-3" style={{ color: s.color }}>{s.icon}</div>
            <div className="text-2xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 최근 결제 */}
      <h2 className="text-lg font-bold text-white mb-4">최근 결제</h2>
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
        <table className="w-full text-sm">
          <thead style={{ background: 'var(--surface)' }}>
            <tr>
              {['수강생', '강의', '금액', '결제일'].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentPayments?.map((p: any, i) => (
              <tr key={p.id} className="border-t" style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                <td className="px-4 py-3 text-white">{p.users?.name || p.users?.email}</td>
                <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>{p.courses?.title}</td>
                <td className="px-4 py-3 font-bold" style={{ color: 'var(--mint)' }}>{p.amount.toLocaleString()}원</td>
                <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                  {p.paid_at ? new Date(p.paid_at).toLocaleDateString('ko-KR') : '-'}
                </td>
              </tr>
            ))}
            {(!recentPayments || recentPayments.length === 0) && (
              <tr><td colSpan={4} className="px-4 py-8 text-center" style={{ color: 'var(--text-muted)' }}>결제 내역이 없습니다.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
