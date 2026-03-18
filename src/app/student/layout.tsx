import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, LayoutDashboard, User, LogOut } from 'lucide-react'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('name, role').eq('id', user.id).single() as any

  return (
    <div className="min-h-screen flex">
      {/* 사이드바 */}
      <aside className="w-64 flex-shrink-0 border-r flex flex-col" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
          <Link href="/" className="flex items-center gap-1">
            <span className="font-bold" style={{ color: 'var(--mint)' }}>Beyond</span>
            <span className="font-bold text-white">Class</span>
          </Link>
          <div className="mt-3">
            <div className="text-sm font-medium text-white">{profile?.name || user.email}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>수강생</div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem href="/student/dashboard" icon={<LayoutDashboard size={18} />} label="대시보드" />
          <NavItem href="/student/courses" icon={<BookOpen size={18} />} label="내 강의" />
          <NavItem href="/student/profile" icon={<User size={18} />} label="프로필" />
        </nav>

        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <form action="/auth/signout" method="POST">
            <button type="submit" className="flex items-center gap-2 text-sm w-full px-3 py-2 rounded-lg hover:bg-white/5 transition-colors" style={{ color: 'var(--text-muted)' }}>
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
    <Link href={href} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-white/5" style={{ color: 'var(--text-muted)' }}>
      {icon} {label}
    </Link>
  )
}
