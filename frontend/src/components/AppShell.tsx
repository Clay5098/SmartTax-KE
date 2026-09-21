import {
  BarChart3,
  Building2,
  BookOpen,
  CalendarClock,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Mail,
  Moon,
  ShieldAlert,
  Sun,
  Wallet,
  Megaphone,
  type LucideIcon,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '../app/AuthProvider'
import { cn } from '../lib/cn'
import { getTheme, setTheme, type Theme } from '../lib/theme'
import { useEffect, useMemo, useState } from 'react'

function NavItem({
  to,
  icon: Icon,
  label,
}: {
  to: string
  icon: LucideIcon
  label: string
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition',
          isActive
            ? 'bg-primary/12 text-foreground'
            : 'text-muted hover:bg-foreground/5 hover:text-foreground',
        )
      }
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </NavLink>
  )
}

export function AppShell() {
  const { user, logout } = useAuth()
  const [theme, setThemeState] = useState<Theme>(() => getTheme())

  useEffect(() => {
    setTheme(theme)
  }, [theme])

  const nav = useMemo(
    () => [
      { to: '/', icon: LayoutDashboard, label: 'Overview' },
      { to: '/properties', icon: Building2, label: 'My properties' },
      { to: '/listings', icon: Megaphone, label: 'Property listings' },
      { to: '/maintenance', icon: CalendarClock, label: 'Maintenance' },
      { to: '/transactions', icon: Wallet, label: 'Transactions' },
      { to: '/returns', icon: FileText, label: 'Draft Returns' },
      { to: '/risk', icon: ShieldAlert, label: 'Risk Alerts' },
      { to: '/assistant', icon: MessageCircle, label: 'Tax Assistant' },
      { to: '/guides', icon: BookOpen, label: 'Guides' },
    ],
    [],
  )

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-[1320px] gap-4 px-4 py-4">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="card h-full border-white/60 bg-[#fbfaf6]/90 p-4 shadow-[0_20px_60px_rgba(45,55,40,0.08)] dark:border-border dark:bg-surface/90">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="brand-mark grid h-11 w-11 place-items-center rounded-2xl text-white shadow-soft">
                  <Home className="h-5 w-5" strokeWidth={2.4} />
                </div>
                <div>
                  <div className="font-display text-base font-bold tracking-tight">SmartTax <span className="text-primary">KE</span></div>
                  <div className="text-xs text-muted">Homes, handled beautifully</div>
                </div>
              </div>

              <button
                className="btn-ghost rounded-xl p-2"
                aria-label="Toggle theme"
                onClick={() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="mt-5 space-y-1">
              {nav.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}

              {user?.role === 'admin' ? (
                <NavItem to="/admin" icon={BarChart3} label="Admin" />
              ) : null}
            </div>

            <div className="mt-6 border-t border-border/70 pt-4">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{user?.full_name}</div>
                  <div className="mt-0.5 flex items-center gap-2 truncate text-xs text-muted"><Mail className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{user?.email}</span></div>
                </div>
                <button
                  className="btn-ghost rounded-xl p-2"
                  onClick={() => logout()}
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1">
          <div className="card p-4 lg:hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-base font-bold"><div className="brand-mark grid h-8 w-8 place-items-center rounded-xl text-white"><Home className="h-4 w-4" /></div>SmartTax <span className="text-primary">KE</span></div>
              <div className="flex items-center gap-2">
                <button
                  className="btn-ghost rounded-xl p-2"
                  aria-label="Toggle theme"
                  onClick={() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark'))}
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </button>
                <button className="btn-ghost rounded-xl p-2" onClick={() => logout()}>
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {nav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl border border-border/70 px-3 py-2 text-sm font-semibold',
                      isActive ? 'bg-primary/10' : 'bg-surface/60 hover:bg-surface',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

