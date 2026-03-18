'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { XCircle, Loader2 } from 'lucide-react'
import Link from 'next/link'

function PaymentFailContent() {
  const searchParams = useSearchParams()
  const code = searchParams.get('code')
  const message = searchParams.get('message')

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <XCircle size={64} className="mx-auto mb-6" style={{ color: 'var(--red)' }} />
        <h2 className="text-2xl font-black text-white mb-4">결제 실패</h2>
        <p className="mb-2" style={{ color: 'var(--text-muted)' }}>
          {message || '결제가 취소되었거나 오류가 발생했습니다.'}
        </p>
        {code && (
          <p className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
            오류 코드: {code}
          </p>
        )}
        <div className="flex gap-3 justify-center">
          <Link
            href="/courses"
            className="px-6 py-3 rounded-xl font-bold border"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
          >
            강의 목록
          </Link>
          <button
            onClick={() => window.history.go(-2)}
            className="px-6 py-3 rounded-xl font-bold text-black"
            style={{ background: 'var(--mint)' }}
          >
            다시 결제하기
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={40} style={{ color: 'var(--mint)' }} />
      </div>
    }>
      <PaymentFailContent />
    </Suspense>
  )
}
