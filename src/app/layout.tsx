import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '비욘드클래스 | 당신의 지식을 수익으로',
  description: '검증된 강사들의 고퀄리티 강의. 실전에서 바로 쓰는 지식으로 수익을 만드세요.',
  keywords: '온라인 강의, 재테크, 이커머스, 마케팅, AI, 비욘드클래스',
  openGraph: {
    title: '비욘드클래스 | 당신의 지식을 수익으로',
    description: '검증된 강사들의 고퀄리티 강의',
    url: 'https://beyondclass.co.kr',
    siteName: '비욘드클래스',
    locale: 'ko_KR',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
