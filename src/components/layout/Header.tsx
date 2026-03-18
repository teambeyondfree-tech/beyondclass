'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)', borderColor: 'var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold" style={{ color: 'var(--mint)' }}>Beyond</span>
            <span className="text-xl font-bold text-white">Class</span>
          </Link>

          {/* 데스크탑 네비 */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/courses" className="text-sm hover:text-white transition-colors" style={{ color: 'var(--text-muted)' }}>강의 목록</Link>
            <Link href="/about" className="text-sm hover:text-white transition-colors" style={{ color: 'var(--text-muted)' }}>소개</Link>
            <Link href="/apply" className="text-sm font-medium px-4 py-2 rounded-lg border transition-colors hover:bg-white hover:text-black" style={{ borderColor: 'var(--mint)', color: 'var(--mint)' }}>강사 지원</Link>
            <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-lg text-black transition-colors" style={{ background: 'var(--mint)' }}>수강생 로그인</Link>
          </nav>

          {/* 모바일 햄버거 */}
          <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)} style={{ color: 'var(--text-muted)' }}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      {menuOpen && (
        <div className="md:hidden border-t px-4 py-4 flex flex-col gap-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <Link href="/courses" className="text-sm" style={{ color: 'var(--text-muted)' }} onClick={() => setMenuOpen(false)}>강의 목록</Link>
          <Link href="/about" className="text-sm" style={{ color: 'var(--text-muted)' }} onClick={() => setMenuOpen(false)}>소개</Link>
          <Link href="/apply" className="text-sm font-medium" style={{ color: 'var(--mint)' }} onClick={() => setMenuOpen(false)}>강사 지원</Link>
          <Link href="/login" className="text-sm font-medium" style={{ color: 'var(--mint)' }} onClick={() => setMenuOpen(false)}>수강생 로그인</Link>
        </div>
      )}
    </header>
  )
}
