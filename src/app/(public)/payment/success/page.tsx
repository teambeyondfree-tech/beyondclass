'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle, Loader2, XCircle } from 'lucide-react'
import Link from 'next/link'

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    async function confirmPayment() {
      const paymentKey = searchParams.get('paymentKey')
      const orderId = searchParams.get('orderId')
      const amount = searchParams.get('amount')
      const paymentId = searchParams.get('paymentId')

      if (!paymentKey || !orderId || !amount || !paymentId) {
        setStatus('error')
        setErrorMsg('결제 정보가 올바르지 않습니다.')
        return
      }

      try {
        const res = await fetch('/api/payments/toss/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentKey,
            orderId,
            amount: Number(amount),
            paymentId,
          }),
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.error || '결제 승인 실패')
        }

        setStatus('success')
      } catch (e: any) {
        setStatus('error')
        setErrorMsg(e.message || '결제 확인 중 오류가 발생했습니다.')
      }
    }

    confirmPayment()
  }, [searchParams])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4" size={48} style={{ color: 'var(--mint)' }} />
          <p className="text-lg text-white font-bold">결제 확인 중...</p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>잠시만 기다려주세요</p>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <XCircle size={64} className="mx-auto mb-6" style={{ color: 'var(--red)' }} />
          <h2 className="text-2xl font-black text-white mb-4">결제 실패</h2>
          <p className="mb-6" style={{ color: 'var(--text-muted)' }}>{errorMsg}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => router.back()}
              className="px-6 py-3 rounded-xl font-bold border"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              다시 시도
            </button>
            <Link
              href="/courses"
              className="px-6 py-3 rounded-xl font-bold text-black"
              style={{ background: 'var(--mint)' }}
            >
              강의 목록
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <CheckCircle size={64} className="mx-auto mb-6" style={{ color: 'var(--mint)' }} />
        <h2 className="text-3xl font-black text-white mb-4">결제 완료!</h2>
        <p className="mb-2" style={{ color: 'var(--text-muted)' }}>수강 등록이 완료되었습니다.</p>
        <p className="mb-8" style={{ color: 'var(--text-muted)' }}>지금 바로 강의를 시작하세요.</p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/student/dashboard"
            className="px-8 py-4 rounded-xl font-bold text-black text-lg glow-mint"
            style={{ background: 'var(--mint)' }}
          >
            내 강의실로 이동
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={40} style={{ color: 'var(--mint)' }} />
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  )
}
