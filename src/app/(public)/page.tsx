import Link from 'next/link'
import { ArrowRight, TrendingUp, Users, Award, ChevronRight } from 'lucide-react'

const PROCESS_STEPS = [
  { step: '01', title: '강사 지원', desc: '간단한 지원서 제출' },
  { step: '02', title: '심사', desc: 'BF그룹 검토 (3~5일)' },
  { step: '03', title: '기획', desc: '강의 구성 & 커리큘럼' },
  { step: '04', title: '제작', desc: '영상 촬영 & 업로드' },
  { step: '05', title: '런칭', desc: 'Meta 광고 → 매출 발생' },
]

const SUCCESS_CASES = [
  { name: '김○○ 강사', category: '이커머스', revenue: '4,200만원', conversion: '23%', cohort: '3기 누적' },
  { name: '이○○ 강사', category: 'AI 자동화', revenue: '2,800만원', conversion: '19%', cohort: '2기 누적' },
  { name: '박○○ 강사', category: '재테크', revenue: '6,100만원', conversion: '25%', cohort: '5기 누적' },
]

export default function HomePage() {
  return (
    <div>
      {/* 히어로 섹션 */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* 배경 그라디언트 */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--mint)' }} />
          <div className="absolute bottom-1/3 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--red)' }} />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-8 border" style={{ borderColor: 'var(--mint)', color: 'var(--mint)', background: 'rgba(0,245,212,0.08)' }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--mint)' }} />
            현재 3개 강의 모집중
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight mb-6">
            당신의 지식을<br />
            <span style={{ color: 'var(--mint)' }}>수익으로</span>
          </h1>

          <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-10" style={{ color: 'var(--text-muted)' }}>
            BF그룹과 함께 강의를 런칭하세요.<br />
            평균 전환율 17~25%, 검증된 마케팅 시스템으로 매출을 만들어드립니다.
          </p>

          {/* 실적 카운터 */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            {[
              { label: '누적 매출', value: '3.2억+' },
              { label: '활동 강사', value: '12명' },
              { label: '평균 전환율', value: '21%' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black" style={{ color: 'var(--mint)' }}>{stat.value}</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-black text-lg transition-all hover:opacity-90 hover:scale-105 glow-mint" style={{ background: 'var(--mint)' }}>
              강사 지원하기 <ArrowRight size={20} />
            </Link>
            <Link href="/courses" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-lg border transition-all hover:bg-white hover:text-black" style={{ borderColor: 'var(--border)' }}>
              강의 둘러보기
            </Link>
          </div>
        </div>
      </section>

      {/* 프로세스 섹션 */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">런칭까지 5단계</h2>
            <p style={{ color: 'var(--text-muted)' }}>지원부터 매출 발생까지 BF그룹이 함께합니다</p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            {PROCESS_STEPS.map((item, idx) => (
              <div key={item.step} className="flex items-center gap-4 flex-1">
                <div className="flex-1 p-6 rounded-2xl border text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <div className="text-xs font-bold mb-2" style={{ color: 'var(--mint)' }}>STEP {item.step}</div>
                  <div className="font-bold text-white mb-1">{item.title}</div>
                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
                {idx < PROCESS_STEPS.length - 1 && (
                  <ChevronRight className="hidden md:block flex-shrink-0" size={20} style={{ color: 'var(--border)' }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 성공 사례 섹션 */}
      <section className="py-24 px-4" style={{ background: 'var(--surface)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">실제 성과</h2>
            <p style={{ color: 'var(--text-muted)' }}>BF그룹 강사들의 실제 매출 실적입니다</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUCCESS_CASES.map((c) => (
              <div key={c.name} className="p-6 rounded-2xl border" style={{ background: 'var(--background)', borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm px-2 py-1 rounded-md" style={{ background: 'rgba(0,245,212,0.1)', color: 'var(--mint)' }}>{c.category}</span>
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{c.cohort}</span>
                </div>
                <div className="text-3xl font-black text-white mb-1">{c.revenue}</div>
                <div className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>전환율 <span style={{ color: 'var(--mint)' }}>{c.conversion}</span></div>
                <div className="font-medium text-white">{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 하단 CTA */}
      <section className="py-24 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-6">
            지금 시작하세요
          </h2>
          <p className="text-lg mb-10" style={{ color: 'var(--text-muted)' }}>
            전문 지식이 있다면 충분합니다.<br />마케팅, 플랫폼, 고객 관리는 BF그룹이 담당합니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/apply" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-black text-lg glow-mint" style={{ background: 'var(--mint)' }}>
              강사 지원하기 <ArrowRight size={20} />
            </Link>
            <Link href="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-white text-lg border" style={{ borderColor: 'var(--border)' }}>
              수강생 로그인
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
