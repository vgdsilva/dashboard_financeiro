import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import { ChartLine, LayoutDashboard, LogOut, Menu, ReceiptText, Tags, Table2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useMe } from '@/hooks/use-finance'
import { clearToken } from '@/lib/auth'
import { cn } from '@/lib/utils'

const links = [
  { to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/lancamentos', labelKey: 'nav.transactions', icon: ReceiptText },
  { to: '/fluxo-de-caixa', labelKey: 'nav.cashFlow', icon: Table2 },
  { to: '/categorias', labelKey: 'nav.categories', icon: Tags },
]

export function AppLayout() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: user } = useMe()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    clearToken()
    queryClient.clear()
    navigate('/entrar')
  }

  return (
    <div className="flex min-h-screen mesh-light">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r mesh-sidebar transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center gap-3 border-b px-5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ChartLine className="size-5" />
          </div>
          <p className="font-semibold leading-tight">{t('app.name')}</p>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label={t('nav.closeMenu')}
          >
            <X className="size-4" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )
              }
            >
              <link.icon className="size-4" />
              {t(link.labelKey)}
            </NavLink>
          ))}
        </nav>

        <Separator />

        <div className="space-y-3 p-3">
          {user && (
            <div className="px-2 text-sm leading-tight">
              <p className="truncate font-medium">{user.nome}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          )}
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            <LogOut className="size-4" />
            {t('nav.signOut')}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b mesh-card px-4 lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)} aria-label={t('nav.openMenu')}>
            <Menu className="size-5" />
          </Button>
          <p className="font-semibold">{t('app.name')}</p>
        </header>

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          {t('nav.skipToContent')}
        </a>
        <main className="flex-1 p-4 lg:p-8" id="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
