import { Link, useRouterState } from '@tanstack/react-router'
import {
  BookOpenCheck,
  FileText,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Sun,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useTheme } from '@/components/layout/ThemeProvider'
import { useAuth } from '@/features/auth/context'
import { signOut } from '@/features/auth/api'
import { GuidePanel } from '@/features/guide/components/GuidePanel'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Job Tracker', icon: KanbanSquare },
  { to: '/resume', label: 'Resume Studio', icon: FileText },
  { to: '/learn', label: 'Learning Paths', icon: BookOpenCheck },
] as const

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <div className="flex h-screen bg-background">
      <aside className="flex w-14 shrink-0 flex-col border-r bg-sidebar lg:w-60">
        <div className="flex h-14 items-center justify-center border-b px-2 lg:justify-start lg:px-4">
          <Link to="/" className="font-heading text-lg font-semibold tracking-tight">
            <span className="lg:hidden">n<span className="text-primary">s</span></span>
            <span className="hidden lg:inline">
              next<span className="text-primary">-stage-</span>ai
            </span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to)
            return (
              <Link
                key={to}
                to={to}
                title={label}
                className={`flex items-center justify-center gap-3 rounded-md px-2 py-2 text-sm font-medium transition-colors lg:justify-start lg:px-3 ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground'
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="hidden lg:inline">{label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="border-t p-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-center gap-3 px-2 lg:justify-start lg:px-3"
              >
                <Avatar className="size-6">
                  <AvatarImage src={user?.photoURL ?? undefined} />
                  <AvatarFallback className="text-xs">
                    {user?.displayName?.[0]?.toUpperCase() ?? '?'}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden truncate text-sm lg:inline">
                  {user?.displayName ?? 'Account'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <Settings className="size-4" /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
                Toggle theme
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => void signOut()}>
                <LogOut className="size-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
      <GuidePanel />
    </div>
  )
}
