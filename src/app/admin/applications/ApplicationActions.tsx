'use client'
import { useState } from 'react'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'

export function ApplicationActions({ id, currentStatus }: { id: string; currentStatus: string }) {
  const [status, setStatus] = useState(currentStatus)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [pendingAction, setPendingAction] = useState<'approved' | 'rejected' | null>(null)

  if (status === 'approved') {
    return <span className="text-sm font-bold" style={{ color: '#00F5D4' }}>✅ 승인됨</span>
  }
  if (status === 'rejected') {
    return <span className="text-sm font-bold" style={{ color: '#FF2D46' }}>❌ 거절됨</span>
  }

  async function handleSubmit() {
    if (!pendingAction) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: pendingAction, reviewer_notes: notes || null }),
      })
      if (res.ok) {
        setStatus(pendingAction)
        setExpanded(false)
        setNotes('')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 min-w-[160px]">
      {!expanded ? (
        <div className="flex gap-2">
          <button
            onClick={() => { setPendingAction('approved'); setExpanded(true) }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-opacity hover:opacity-80"
            style={{ background: 'rgba(0,245,212,0.1)', color: '#00F5D4' }}
          >
            <CheckCircle size={13} /> 승인
          </button>
          <button
            onClick={() => { setPendingAction('rejected'); setExpanded(true) }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-opacity hover:opacity-80"
            style={{ background: 'rgba(255,45,70,0.1)', color: '#FF2D46' }}
          >
            <XCircle size={13} /> 거절
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs font-bold" style={{ color: pendingAction === 'approved' ? '#00F5D4' : '#FF2D46' }}>
            {pendingAction === 'approved' ? '✅ 승인' : '❌ 거절'} 처리
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="메모 (선택)"
            rows={2}
            className="w-full text-xs px-3 py-2 rounded-lg border outline-none resize-none"
            style={{ background: 'var(--background)', borderColor: 'var(--border)', color: 'white' }}
          />
          <div className="flex gap-2">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold flex-1 transition-opacity hover:opacity-80"
              style={{
                background: pendingAction === 'approved' ? 'rgba(0,245,212,0.2)' : 'rgba(255,45,70,0.2)',
                color: pendingAction === 'approved' ? '#00F5D4' : '#FF2D46',
              }}
            >
              {loading ? <Loader2 size={12} className="animate-spin" /> : '확인'}
            </button>
            <button
              onClick={() => { setExpanded(false); setNotes('') }}
              className="px-3 py-1.5 rounded-lg text-xs transition-opacity hover:opacity-80"
              style={{ color: 'var(--text-muted)' }}
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
