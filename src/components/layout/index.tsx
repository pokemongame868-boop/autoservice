'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui'

const NAV = [
  { href: '/dashboard', label: 'Главная', icon: '▦' },
  { href: '/orders', label: 'Заказы', icon: '▣' },
  { href: '/clients', label: 'Клиенты', icon: '◉' },
  { href: '/cars', label: 'Машины', icon: '◇' },
  { href: '/employees', label: 'Сотрудники', icon: '◎' },
  { href: '/faq', label: 'FAQ', icon: '?' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, signOut } = useAuth()

  return (
    <aside className="fixed left-0 top-0 h-full w-56 bg-[var(--surface-1)] border-r border-[var(--border)] flex flex-col z-40">
      <div className="px-5 py-5 border-b border-[var(--border)]">
        <span className="font-bold text-sm tracking-widest text-[var(--accent)] uppercase">AutoService</span>
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                active
                  ? 'bg-[var(--accent)]/10 text-[var(--accent)] font-medium'
                  : 'text-[var(--text-2)] hover:bg-[var(--surface-2)] hover:text-[var(--text-1)]'
              }`}
            >
              <span className="text-base leading-none">{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--text-3)] truncate mb-2">{user?.email}</p>
        <Button variant="ghost" size="sm" className="w-full" onClick={signOut}>
          Выйти
        </Button>
      </div>
    </aside>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Sidebar />
      <main className="ml-56 min-h-screen">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}

export function PageHeader({ title, description, action }: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-1)] tracking-tight">{title}</h1>
        {description && <p className="text-sm text-[var(--text-3)] mt-1">{description}</p>}
      </div>
      {action}
    </div>
  )
}
