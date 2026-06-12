import { Link, useLocation } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuthStore } from '@/stores/auth-store'
import { getServerUrl } from '@/lib/api'
import { Search, Bell, LogOut } from 'lucide-react'
import { useLogout } from '@/hooks/use-auth'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useState } from 'react'

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/users': 'Users',
  '/admin/quizzes': 'Quizzes',
  '/admin/categories': 'Categories',
}

export function AdminTopbar() {
  const { user } = useAuthStore()
  const location = useLocation()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const [showLogout, setShowLogout] = useState(false)

  const currentTitle = pageTitles[location.pathname] || 'Admin'

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync()
      navigate('/login')
    } catch {
      toast.error('Failed to logout')
    }
  }

  return (
    <header
      className="sticky top-0 z-30 h-14 bg-background/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 sm:px-6"
    >
      {/* Left: Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold tracking-tight">{currentTitle}</h1>
          <span className="hidden sm:inline text-xs text-text-secondary">
            / {location.pathname.split('/').filter(Boolean).join(' / ')}
          </span>
        </div>
      </div>

      {/* Right: Search + Notifications + User */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-border text-text-secondary text-xs">
          <Search className="h-3.5 w-3.5" />
          <span>Search...</span>
          <kbd className="hidden lg:inline-flex text-[10px] px-1 py-0.5 rounded bg-muted border border-border font-mono">
            ⌘K
          </kbd>
        </div>

        {/* Notifications */}
        <button className="relative h-8 w-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text hover:bg-surface-hover transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-error" />
        </button>

        {/* User avatar */}
        <div className="relative">
          <button
            onClick={() => setShowLogout(!showLogout)}
            className="flex items-center gap-2 p-1 rounded-lg hover:bg-surface-hover transition-colors"
          >
            <Avatar className="h-7 w-7">
              <AvatarImage src={getServerUrl(user?.profileImage)} />
              <AvatarFallback className="text-[10px] font-medium bg-primary/10 text-primary">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </AvatarFallback>
            </Avatar>
            <span className="hidden sm:block text-sm font-medium">{user?.username}</span>
          </button>

          {showLogout && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowLogout(false)} />
              <div className="absolute right-0 top-full mt-1 w-48 bg-surface border border-border rounded-xl shadow-dropdown z-20 overflow-hidden animate-slide-down">
                <div className="p-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setShowLogout(false)}
                    className="block w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-surface-hover transition-colors"
                  >
                    Back to app
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm rounded-lg text-error hover:bg-error/5 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
