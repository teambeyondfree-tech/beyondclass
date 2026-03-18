import { createClient } from '@/lib/supabase/server'
import { CreditCard, TrendingUp, RefreshCcw, AlertCircle } from 'lucide-react'

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  paid: { label: '결제완료', color: '#00F5D4', bg: 'rgba(0,245,212,0.1)' },
  pending: { label: '대기중', color: '#888', bg: 'rgba(136,136,136,0.1)' },
  refunded: { label: '환불', color: '#FFA500', bg: 'rgba(255,165,0,0.1)' },
  failed: { label: '실패', color: '#FF2D46', bg: 'rgba(255,45,70,0.1)' },
}

export default async function AdminPaymentsPage() {
  const supabase = await createClient()

  const { data: payments } = await supabase
    .from('payments')
    .select(`
      id, amount, method, status, paid_at, refunded_at, toss_payment_key,
      users!inner(name, email),
      courses!inner(title, category)
    `)
    .order('paid_at', { ascending: false, nullsFirst: false }) as any

  const paidList = payments?.filter((p: any) => p.status === 'paid') || []
  const totalRevenue = paidList.reduce((s: number, p: any) => s + Number(p.amount), 0)

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)
  const monthRevenue = paidList
    .filter((p: any) => p.paid_at && new Date(p.paid_at) >= startOfMonth)
    .reduce((s: number, p: any) => s + Number(p.amount), 0)

  const refundCount = payments?.filter((p: any) => p.status === 'refunded').length || 0
  const failCount = payments?.filter((p: any) => p.status === 'failed').length || 0

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">결제/정산 관리</h1>

      {/* 통계 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: '이번 달 매출', value: `${monthRevenue.toLocaleString()}원`, icon: <TrendingUp size={20} />, color: 'var(--mint)' },
          { label: '누적 매출', value: `${totalRevenue.toLocaleString()}원`, icon: <CreditCard size={20} />, color: 'var(--mint)' },
          { label: '결제 완료', value: `${paidList.length}건`, icon: <CreditCard size={20} />, color: 'var(--mint)' },
          { label: '환불/실패', value: `${refundCount + failCount}건`, icon: refundCount + failCount > 0 ? <AlertCircle size={20} /> : <RefreshCcw size={20} />, color: refundCount + failCount > 0 ? 'var(--red)' : 'var(--mint)' },
        ].map((s) => (
          <div key={s.label} className="p-5 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 mb-3" style={{ color: s.color }}>{s.icon}</div>
            <div className="text-2xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 결제 목록 */}
      <h2 className="text-lg font-bold text-white mb-4">결제 내역</h2>
      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
        <table className="w-full text-sm">
          <thead style={{ background: 'var(--surface)' }}>
            <tr>
              {['수강생', '강의', '결제금액', '결제수단', '결제일', '상태'].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments?.map((p: any, i: number) => {
              const st = STATUS_CONFIG[p.status] || STATUS_CONFIG.pending
              return (
                <tr key={p.id} className="border-t" style={{ borderColor: 'var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{(p.users as any)?.name || '-'}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{(p.users as any)?.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-white">{(p.courses as any)?.title}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{(p.courses as any)?.category}</div>
                  </td>
                  <td className="px-4 py-3 font-bold" style={{ color: 'var(--mint)' }}>
                    {Number(p.amount).toLocaleString()}원
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                    {p.method || '-'}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                    {p.paid_at ? new Date(p.paid_at).toLocaleDateString('ko-KR') : '-'}
                    {p.refunded_at && (
                      <div className="text-xs" style={{ color: '#FFA500' }}>
                        환불: {new Date(p.refunded_at).toLocaleDateString('ko-KR')}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{ background: st.bg, color: st.color }}
                    >
                      {st.label}
                    </span>
                  </td>
                </tr>
              )
            })}
            {(!payments || payments.length === 0) && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center" style={{ color: 'var(--text-muted)' }}>
                  결제 내역이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
