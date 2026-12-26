'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Home,
  BookOpen,
  FolderKanban,
  Users,
  Milestone,
  Image as ImageIcon,
  Briefcase,
  Wrench,
  Award,
  ShieldCheck,
  BarChart3,
  Activity,
  Settings,
  ExternalLink,
  Menu,
  Moon,
  Sun,
  LogOut,
  Building2,
  type LucideIcon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { href: '/admin', label: 'Home', icon: Home },
  { href: '/admin/journal', label: 'Journal', icon: BookOpen },
  { href: '/admin/portfolio', label: 'Projects', icon: FolderKanban },
  { href: '/admin/community', label: 'Community', icon: Users },
  { href: '/admin/journey', label: 'Experience', icon: Milestone },
  { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
  { href: '/admin/services', label: 'Services', icon: Briefcase },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/certifications', label: 'Certifications', icon: Award },
  { href: '/admin/memberships', label: 'Memberships', icon: ShieldCheck },
  { href: '/admin/brands', label: 'Brands', icon: Building2 },
  { href: '/admin/stats', label: 'Impact Stats', icon: BarChart3 },
  { href: '/admin/activity', label: 'Activity', icon: Activity },
]

const FOOTER_NAV_ITEMS: NavItem[] = [
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

function getSectionLabel(pathname: string): string {
  if (pathname === '/admin') return 'Home'
  const all = [...PRIMARY_NAV_ITEMS, ...FOOTER_NAV_ITEMS]
  const match = all.find((item) => item.href !== '/admin' && pathname.startsWith(item.href))
  return match?.label ?? 'Admin'
}

function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-muted-foreground"
      >
        <Sun className="h-4 w-4" />
      </button>
    )
  }

  const isDark = (resolvedTheme || theme) === 'dark'

  return (
    <button
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-muted-foreground hover:bg-secondary/70 hover:text-foreground transition-colors cursor-pointer"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}

function SidebarNavList({
  items,
  pathname,
  collapsed,
  onNavigate,
}: {
  items: NavItem[]
  pathname: string
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const Icon = item.icon
        const active =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={item.label}
            className={`group flex items-center ${
              collapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2'
            } rounded-2xl text-[13px] transition-colors ${
              active
                ? 'bg-slate-200/75 dark:bg-secondary text-foreground font-semibold'
                : 'text-slate-600 dark:text-muted-foreground hover:bg-slate-100/90 dark:hover:bg-secondary/60 hover:text-foreground font-medium'
            }`}
          >
            <Icon
              className={`h-[17px] w-[17px] shrink-0 stroke-[1.75] transition-colors ${
                active
                  ? 'text-foreground'
                  : 'text-slate-500 dark:text-muted-foreground group-hover:text-foreground'
              }`}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const isLogin = pathname === '/admin/login'
  const isPreview = pathname === '/admin/journal/preview'
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const sectionLabel = getSectionLabel(pathname)
  const isEditingPage =
    pathname.endsWith('/new') ||
    (pathname.split('/').length >= 4 && pathname.startsWith('/admin/'))

  useEffect(() => {
    try {
      const saved = localStorage.getItem('admin_sidebar_collapsed')
      if (saved !== null) {
        setCollapsed(saved === 'true')
      }
    } catch {
      // ignore
    }
  }, [])

  const toggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setOpen((prev) => !prev)
      return
    }
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('admin_sidebar_collapsed', String(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/admin/login')
    router.refresh()
  }

  if (isLogin || isPreview) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-white dark:bg-background text-foreground flex flex-col">
      {/* Minimal Clean Top Header Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/70 bg-white/95 dark:bg-background/95 px-4 md:px-5 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          {/* Unified Sidebar Toggle (Mobile Drawer / Desktop Collapse) */}
          <button
            type="button"
            aria-label="Toggle navigation sidebar"
            onClick={toggleSidebar}
            className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-slate-600 dark:text-muted-foreground hover:bg-slate-100 dark:hover:bg-secondary hover:text-foreground transition-colors cursor-pointer shrink-0"
          >
            <Menu className="h-[18px] w-[18px] stroke-[1.8]" />
          </button>

          {/* Brand Mark + Name | Active Section */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link href="/admin" className="flex items-center gap-2 shrink-0">
              <span className="w-7 h-7 rounded-2xl bg-[#0056D2] text-white font-bold text-xs flex items-center justify-center">
                N
              </span>
              <span className="text-sm font-bold tracking-tight text-foreground">
                Nestor Anyanwu
              </span>
            </Link>
            <span className="h-4 w-px bg-border shrink-0 hidden sm:inline-block" aria-hidden="true" />
            <span className="text-sm font-normal text-muted-foreground truncate hidden sm:inline-block">
              {sectionLabel}
            </span>
          </div>
        </div>

        {/* Minimal Right Utility Icons */}
        <div className="flex items-center gap-1.5">
          <Link
            href="/"
            target="_blank"
            title="View live website"
            aria-label="View live website"
            className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-muted-foreground hover:bg-secondary/70 hover:text-foreground transition-colors"
          >
            <ExternalLink className="h-4 w-4 stroke-[1.8]" />
          </Link>

          <Link
            href="/admin/activity"
            title="Activity logs"
            aria-label="Activity logs"
            className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-muted-foreground hover:bg-secondary/70 hover:text-foreground transition-colors"
          >
            <Activity className="h-4 w-4 stroke-[1.8]" />
          </Link>

          <ThemeToggle />

          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-2xl text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 stroke-[1.8]" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Backdrop */}
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main App Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Clean Minimal Left Sidebar */}
        <aside
          className={`fixed bottom-0 top-14 left-0 z-50 flex flex-col border-r border-border/70 bg-slate-50/80 dark:bg-card/40 px-2.5 py-3 transition-all duration-200 ${
            collapsed ? 'w-[228px] md:w-[60px]' : 'w-[228px]'
          } ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
        >
          <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
            <SidebarNavList
              items={PRIMARY_NAV_ITEMS}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={() => setOpen(false)}
            />
          </div>

          <div className="pt-2.5 mt-2.5 border-t border-border/70">
            <SidebarNavList
              items={FOOTER_NAV_ITEMS}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </aside>

        {/* Main Content Canvas */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
            collapsed ? 'md:ml-[60px]' : 'md:ml-[228px]'
          }`}
        >
          <main
            className={`flex-1 w-full ${
              isEditingPage
                ? 'max-w-none px-5 sm:px-8 py-6 sm:py-7'
                : 'max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-8'
            }`}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
