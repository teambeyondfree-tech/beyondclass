'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'
import { ShieldCheck, Loader2 } from 'lucide-react'

const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!

type Course = {
  id: string
  title: string
  price: number
  installment_months: number
  thumbnail_url: string | null
  category: string
}

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.courseId as string

  const [course, setCourse] = useState<Course | null>(null)
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  const widgetRef = useRef<any>(null)
  const paymentWidgetContainerRef = useRef<HTMLDivElement>(null)
  const agreementContainerRef = useRef<HTMLDivElement>(null)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  // 초기 데이터 로드
  useEffect(() => {
    async function init() {
      // 로그인 확인
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) {
        router.push(`/login?redirect=/payment/${courseId}`)
        return
      }

      // 유저 프로필 조회
      const { data: profile } = await supabase
        .from('users')
        .select('name, email')
        .eq('id', authUser.id)
        .single()

      setUser({
        id: authUser.id,
        email: authUser.email || profile?.email || '',
        name: profile?.name,
      })

      // 강의 정보 조회
      const { data: courseData } = await supabase
        .from('courses')
        .select('id, title, price, installment_months, thumbnail_url, category')
        .eq('id', courseId)
        .single()

      if (!courseData) {
        setError('강의를 찾을 수 없습니다.')
        setLoading(false)
        return
      }

      setCourse(courseData as Course)
      setLoading(false)
    }

    init()
  }, [courseId])

  // Toss Payment Widget 초기화
  useEffect(() => {
    if (!course || !user || widgetRef.current) return

    const script = document.createElement('script')
    script.src = 'https://js.tosspayments.com/v2/standard'
    script.onload = async () => {
      try {
        // @ts-ignore
        const tossPayments = await window.TossPayments(TOSS_CLIENT_KEY)
        const widgets = tossPayments.widgets({ customerKey: user.id })

        await widgets.setAmount({ currency: 'KRW', value: course.price })

        await Promise.all([
          widgets.renderPaymentMethods({
            selector: '#payment-method',
            variantKey: 'DEFAULT',
          }),
          widgets.renderAgreement({
            selector: '#payment-agreement',
            variantKey: 'AGREEMENT',
          }),
        ])

        widgetRef.current = widgets
      } catch (e) {
        console.error('Toss widget init error:', e)
        setError('결제 위젯 로드에 실패했습니다. 새로고침 해주세요.')
      }
    }
    document.head.appendChild(script)

    return () => {
      script.remove()
    }
  }, [course, user])

  const handlePayment = async () => {
    if (!widgetRef.current || !course || paying) return

    setPaying(true)
    setError('')

    try {
      // 서버에 주문 생성
      const res = await fetch('/api/payments/toss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: course.id }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      // Toss 결제 요청
      await widgetRef.current.requestPayment({
        orderId: data.orderId,
        orderName: data.orderName,
        customerEmail: user?.email,
        customerName: user?.name || undefined,
        successUrl: `${window.location.origin}/payment/success?paymentId=${data.paymentId}`,
        failUrl: `${window.location.origin}/payment/fail`,
      })
    } catch (e: any) {
      if (e.code === 'USER_CANCEL') {
        // 사용자가 취소한 경우
      } else {
        setError(e.message || '결제 처리 중 오류가 발생했습니다.')
      }
    } finally {
      setPaying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--mint)' }} />
      </div>
    )
  }

  if (error && !course) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-lg text-white mb-4">{error}</p>
          <button onClick={() => router.back()} className="px-6 py-3 rounded-xl font-bold" style={{ background: 'var(--surface)', color: 'var(--text-muted)' }}>
            돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <h1 className="text-2xl font-black text-white mb-8 text-center">결제하기</h1>

        {/* 주문 요약 */}
        <div className="p-6 rounded-2xl border mb-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <h2 className="text-sm font-bold mb-4" style={{ color: 'var(--text-muted)' }}>주문 정보</h2>
          <div className="flex gap-4">
            {course?.thumbnail_url && (
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>
                {course?.category}
              </span>
              <h3 className="text-lg font-bold text-white mt-1 truncate">{course?.title}</h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
            <span style={{ color: 'var(--text-muted)' }}>결제 금액</span>
            <span className="text-2xl font-black text-white">{course?.price.toLocaleString()}원</span>
          </div>
          {course && course.installment_months > 0 && (
            <div className="text-sm mt-1 text-right" style={{ color: 'var(--text-muted)' }}>
              월 {Math.ceil(course.price / course.installment_months).toLocaleString()}원 ({course.installment_months}개월 할부 가능)
            </div>
          )}
        </div>

        {/* Toss 결제 위젯 영역 */}
        <div className="rounded-2xl border overflow-hidden mb-6" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div id="payment-method" ref={paymentWidgetContainerRef} />
          <div id="payment-agreement" ref={agreementContainerRef} />
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="p-4 rounded-xl mb-6 text-sm" style={{ background: 'rgba(255,107,107,0.1)', color: 'var(--red)' }}>
            {error}
          </div>
        )}

        {/* 결제 버튼 */}
        <button
          onClick={handlePayment}
          disabled={paying}
          className="w-full py-4 rounded-xl font-bold text-black text-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-all hover:opacity-90 glow-mint"
          style={{ background: 'var(--mint)' }}
        >
          {paying ? (
            <><Loader2 className="animate-spin" size={20} /> 처리 중...</>
          ) : (
            <>{course?.price.toLocaleString()}원 결제하기</>
          )}
        </button>

        {/* 안내 */}
        <div className="flex items-center justify-center gap-2 mt-4" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck size={16} />
          <span className="text-xs">토스페이먼츠 안전결제로 보호됩니다</span>
        </div>
      </div>
    </div>
  )
}
