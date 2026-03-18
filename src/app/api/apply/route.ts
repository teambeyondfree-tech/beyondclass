import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, sns_url, follower_count, expertise, content_url, topic, target_audience, expected_price } = body

    if (!name || !email || !phone) {
      return NextResponse.json({ error: '필수 항목을 입력해주세요.' }, { status: 400 })
    }

    const supabase = await createAdminClient()

    const { error } = await (supabase as any).from('instructor_applications').insert({
      name, email, phone, sns_url, follower_count, expertise, content_url, topic, target_audience, expected_price,
    })

    if (error) throw error

    // 텔레그램 알림
    await sendTelegramNotification(`🎓 새 강사 지원!\n이름: ${name}\n이메일: ${email}\n전문분야: ${expertise || '-'}`)

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error(e)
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
