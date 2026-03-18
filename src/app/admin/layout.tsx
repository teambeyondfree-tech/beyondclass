import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyAdminToken } from '@/lib/adminAuth'
import Link from 'next/link'
import { LayoutDashboard, BookOpen, Users, FileText, CreditCard, LogOut, Settings } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value

  if (!verifyAdminToken(token)) {
    redirect('/admin/login')
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--background)' }}>
      {/* 관리자 사이드바 */}
      <aside className="w-64 flex-shrink-0 border-r flex flex-col" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
          <Link href="/" className="flex items-center gap-1">
            <span className="font-bold" style={{ color: 'var(--mint)' }}>Beyond</span>
            <span className="font-bold text-white">Class</span>
          </Link>
          <div className="mt-2">
            <div className="text-xs px-2 py-0.5 rounded inline-block" style={{ background: 'rgba(255,45,70,0.15)', color: 'var(--red)' }}>관리자</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <div className="text-xs font-semibold px-3 py-2 mb-1" style={{ color: 'var(--text-muted)' }}>메인</div>
          <NavItem href="/admin" icon={<LayoutDashboard size={18} />} label="대시보드" />
          <NavItem href="/admin/courses" icon={<BookOpen size={18} />} label="강의 관리" />
          <NavItem href="/admin/students" icon={<Users size={18} />} label="수강생 관리" />
          <div className="text-xs font-semibold px-3 py-2 mt-4 mb-1" style={{ color: 'var(--text-muted)' }}>운영</div>
          <NavItem href="/admin/applications" icon={<FileText size={18} />} label="강사 지원 심사" />
          <NavItem href="/admin/payments" icon={<CreditCard size={18} />} label="결제/정산 관리" />
          <div className="text-xs font-semibold px-3 py-2 mt-4 mb-1" style={{ color: 'var(--text-muted)' }}>계정</div>
          <NavItem href="/admin/settings" icon={<Settings size={18} />} label="계정 설정" />
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <form action="/api/admin/auth/logout" method="POST">
            <button
              type="submit"
              className="flex items-center gap-2 text-sm w-full px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              <LogOut size={16} /> 로그아웃
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

function NavItem({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-white/5"
      style={{ color: 'var(--text-muted)' }}
    >
      {icon} {label}
    </Link>
  )
}
