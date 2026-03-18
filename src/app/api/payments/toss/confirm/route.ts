import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY!
const TOSS_CONFIRM_URL = 'https://api.tosspayments.com/v1/payments/confirm'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    }

    const { paymentKey, orderId, amount, paymentId } = await req.json()

    if (!paymentKey || !orderId || !amount || !paymentId) {
      return NextResponse.json({ error: '필수 파라미터가 누락되었습니다.' }, { status: 400 })
    }

    // pending 결제 레코드 확인
    const adminSupabase = await createAdminClient()
    const { data: payment } = await adminSupabase
      .from('payments')
      .select('id, user_id, course_id, amount, status')
      .eq('id', paymentId)
      .single() as any

    if (!payment) {
      return NextResponse.json({ error: '결제 정보를 찾을 수 없습니다.' }, { status: 404 })
    }

    if (payment.status !== 'pending') {
      return NextResponse.json({ error: '이미 처리된 결제입니다.' }, { status: 400 })
    }

    if (payment.user_id !== user.id) {
      return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
    }

    // 금액 검증
    if (payment.amount !== amount) {
      return NextResponse.json({ error: '결제 금액이 일치하지 않습니다.' }, { status: 400 })
    }

    // Toss Payments 승인 요청
    const authHeader = Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')

    const tossRes = await fetch(TOSS_CONFIRM_URL, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    })

    const tossData = await tossRes.json()

    if (!tossRes.ok) {
      // 결제 실패 처리
      await (adminSupabase as any)
        .from('payments')
        .update({ status: 'failed' })
        .eq('id', paymentId)

      return NextResponse.json(
        { error: tossData.message || '결제 승인 실패' },
        { status: 400 }
      )
    }

    // 결제 성공 처리
    await (adminSupabase as any)
      .from('payments')
      .update({
        status: 'paid',
        toss_payment_key: paymentKey,
        method: tossData.method || 'toss',
        paid_at: new Date().toISOString(),
      })
      .eq('id', paymentId)

    // 수강 등록
    await (adminSupabase as any)
      .from('enrollments')
      .insert({
        user_id: user.id,
        course_id: payment.course_id,
        payment_id: paymentId,
      })

    // 텔레그램 알림
    await sendTelegramNotification(
      `결제 완료!\n금액: ${amount.toLocaleString()}원\n강의ID: ${payment.course_id}`
    )

    return NextResponse.json({
      success: true,
      enrollmentCreated: true,
    })
  } catch (e) {
    console.error('Payment confirm error:', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}

async function sendTelegramNotification(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) return

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  }).catch(() => {})
}
