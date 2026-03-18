import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single() as any
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await request.json()
  const { title, slug, category, price, description, cohort, installment_months, cash_discount, status, thumbnail_url, detail_html, head_scripts, recruit_start, recruit_end } = body

  if (!title || !slug || !category || price === undefined || price === '') {
    return NextResponse.json({ error: '강의명, 슬러그, 카테고리, 가격은 필수입니다.' }, { status: 400 })
  }

  const adminClient = await createAdminClient()
  const { data, error } = await (adminClient as any)
    .from('courses')
    .insert({
      instructor_id: user.id,
      title,
      slug,
      category,
      price: Number(price),
      description: description || null,
      cohort: cohort ? Number(cohort) : 1,
      installment_months: installment_months ? Number(installment_months) : 0,
      cash_discount: cash_discount ? Number(cash_discount) : 0,
      status: status || 'draft',
      thumbnail_url: thumbnail_url || null,
      detail_html: detail_html || null,
      head_scripts: head_scripts || null,
      recruit_start: recruit_start || null,
      recruit_end: recruit_end || null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, course: data })
}
