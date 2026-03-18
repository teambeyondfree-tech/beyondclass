import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t mt-20" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-1 mb-3">
              <span className="font-bold text-lg" style={{ color: 'var(--mint)' }}>Beyond</span>
              <span className="font-bold text-lg text-white">Class</span>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>당신의 지식을 수익으로<br />주식회사 비에프그룹</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">바로가기</h4>
            <div className="flex flex-col gap-2">
              <Link href="/courses" className="text-sm hover:text-white transition-colors" style={{ color: 'var(--text-muted)' }}>강의 목록</Link>
              <Link href="/apply" className="text-sm hover:text-white transition-colors" style={{ color: 'var(--text-muted)' }}>강사 지원</Link>
              <Link href="/about" className="text-sm hover:text-white transition-colors" style={{ color: 'var(--text-muted)' }}>회사 소개</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">고객지원</h4>
            <div className="flex flex-col gap-2">
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>대표: 강기태</span>
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>beyondclass.co.kr</span>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-8 text-center" style={{ borderColor: 'var(--border)' }}>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>© 2024 주식회사 비에프그룹. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
