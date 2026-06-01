import { Link, useLocation, useNavigate } from 'react-router'
import { LayoutDashboard, Ticket, Users, LogOut } from 'lucide-react'
import { authClient } from '../lib/auth-client'
import { cn } from '@/lib/utils'

const baseNavItems = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
  { label: 'Tickets', href: '/tickets', icon: Ticket, exact: false },
]

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { data: session } = authClient.useSession()
  const role = (session?.user as unknown as { role: string } | undefined)?.role

  const navItems = role === 'admin'
    ? [...baseNavItems, { label: 'Users', href: '/admin/users', icon: Users, exact: true }]
    : baseNavItems

  const handleSignOut = async () => {
    await authClient.signOut()
    navigate('/login')
  }

  return (
    <aside className="w-[220px] shrink-0 h-screen sticky top-0 flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
            <span className="text-primary text-[11px] font-bold font-mono tracking-wider">HD</span>
          </div>
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-foreground/90 leading-tight">Helpdesk</p>
            <p className="text-[10px] text-muted-foreground leading-tight">Support Console</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground/50 px-3 pb-2">Navigation</p>
        {navItems.map(({ label, href, icon: Icon, exact }) => {
          const isActive = exact
            ? location.pathname === href
            : location.pathname === href || location.pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              to={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-sidebar-foreground/55 hover:text-sidebar-foreground hover:bg-white/5'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0 transition-colors',
                  isActive ? 'text-primary' : 'text-sidebar-foreground/40 group-hover:text-sidebar-foreground/80'
                )}
              />
              <span className="font-medium">{label}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User / Sign out */}
      <div className="px-3 py-4 border-t border-sidebar-border space-y-1">
        <div className="px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5">
          <p className="text-xs font-medium text-foreground/80 truncate">{session?.user.name}</p>
          <p className="text-[10px] text-muted-foreground truncate">{session?.user.email}</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors group"
        >
          <LogOut className="h-3.5 w-3.5 group-hover:text-destructive transition-colors" />
          Sign out
        </button>
      </div>
    </aside>
  )
}
