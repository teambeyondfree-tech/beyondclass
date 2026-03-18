import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { randomUUID } from 'crypto'

// 결제 주문 생성 (pending 상태)
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    }

    const { courseId } = await req.json()

    if (!courseId) {
      return NextResponse.json({ error: '강의 ID가 필요합니다.' }, { status: 400 })
    }

    // 강의 정보 조회
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, title, price, status')
      .eq('id', courseId)
      .single() as any

    if (courseError || !course) {
      return NextResponse.json({ error: '강의를 찾을 수 없습니다.' }, { status: 404 })
    }

    if (course.status !== 'recruiting') {
      return NextResponse.json({ error: '현재 모집중인 강의가 아닙니다.' }, { status: 400 })
    }

    // 이미 수강 중인지 확인
    const { data: existing } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .single() as any

    if (existing) {
      return NextResponse.json({ error: '이미 수강 중인 강의입니다.' }, { status: 400 })
    }

    // 주문 ID 생성
    const orderId = `BC_${Date.now()}_${randomUUID().slice(0, 8)}`

    // pending 결제 레코드 생성
    const { data: payment, error: paymentError } = await (supabase as any)
      .from('payments')
      .insert({
        user_id: user.id,
        course_id: courseId,
        amount: course.price,
        method: 'toss',
        status: 'pending',
      })
      .select('id')
      .single()

    if (paymentError) {
      console.error('Payment insert error:', paymentError)
      return NextResponse.json({ error: '결제 생성 실패' }, { status: 500 })
    }

    return NextResponse.json({
      paymentId: payment.id,
      orderId,
      amount: course.price,
      orderName: course.title,
      customerKey: user.id,
    })
  } catch (e) {
    console.error('Payment create error:', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
