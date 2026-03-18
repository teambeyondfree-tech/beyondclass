import { createClient } from '@/lib/supabase/server'
import { ApplicationActions } from './ApplicationActions'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: '대기중', color: '#888' },
  reviewing: { label: '검토중', color: '#FFA500' },
  approved: { label: '승인됨', color: '#00F5D4' },
  rejected: { label: '거절됨', color: '#FF2D46' },
}

export default async function AdminApplicationsPage() {
  const supabase = await createClient()

  const { data: applications } = await supabase
    .from('instructor_applications')
    .select('*')
    .order('created_at', { ascending: false }) as any

  const stats = {
    pending: applications?.filter((a: any) => a.status === 'pending').length || 0,
    reviewing: applications?.filter((a: any) => a.status === 'reviewing').length || 0,
    approved: applications?.filter((a: any) => a.status === 'approved').length || 0,
    rejected: applications?.filter((a: any) => a.status === 'rejected').length || 0,
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-black text-white mb-8">강사 지원 심사</h1>

      {/* 통계 */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: '대기중', value: stats.pending, color: '#888' },
          { label: '검토중', value: stats.reviewing, color: '#FFA500' },
          { label: '승인됨', value: stats.approved, color: '#00F5D4' },
          { label: '거절됨', value: stats.rejected, color: '#FF2D46' },
        ].map((s) => (
          <div key={s.label} className="p-5 rounded-xl border text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 지원 목록 */}
      {(!applications || applications.length === 0) ? (
        <div className="py-16 text-center rounded-xl border" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
          강사 지원서가 없습니다.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((a: any) => {
            const st = STATUS_CONFIG[a.status] || STATUS_CONFIG.pending
            return (
              <div key={a.id} className="p-6 rounded-xl border" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="font-bold text-white text-lg">{a.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: `${st.color}20`, color: st.color }}
                      >
                        {st.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-sm mb-3">
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>이메일 </span>
                        <span className="text-white">{a.email}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>전화 </span>
                        <span className="text-white">{a.phone}</span>
                      </div>
                      {a.expertise && (
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>전문분야 </span>
                          <span className="text-white">{a.expertise}</span>
                        </div>
                      )}
                      {a.follower_count && (
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>팔로워 </span>
                          <span className="text-white">{Number(a.follower_count).toLocaleString()}명</span>
                        </div>
                      )}
                      {a.topic && (
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>강의 주제 </span>
                          <span className="text-white">{a.topic}</span>
                        </div>
                      )}
                      {a.target_audience && (
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>타겟 </span>
                          <span className="text-white">{a.target_audience}</span>
                        </div>
                      )}
                      {a.expected_price && (
                        <div>
                          <span style={{ color: 'var(--text-muted)' }}>예상 가격 </span>
                          <span className="text-white">{a.expected_price}</span>
                        </div>
                      )}
                    </div>

                    {a.sns_url && (
                      <a
                        href={a.sns_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline"
                        style={{ color: 'var(--mint)' }}
                      >
                        SNS 확인 →
                      </a>
                    )}
                    {a.content_url && (
                      <a
                        href={a.content_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs underline ml-4"
                        style={{ color: 'var(--mint)' }}
                      >
                        콘텐츠 확인 →
                      </a>
                    )}

                    {a.reviewer_notes && (
                      <div className="mt-3 p-3 rounded-lg text-sm" style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
                        메모: {a.reviewer_notes}
                      </div>
                    )}

                    <div className="text-xs mt-3" style={{ color: 'var(--text-muted)' }}>
                      지원일: {new Date(a.created_at).toLocaleDateString('ko-KR')}
                    </div>
                  </div>

                  <ApplicationActions id={a.id} currentStatus={a.status} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
