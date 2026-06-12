import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Settings, LogOut, ChevronDown, Trophy, BookOpen } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuthStore } from '@/stores/auth-store'
import { useLogout } from '@/hooks/use-auth'
import { getServerUrl } from '@/lib/api'
import { ThemeSwitcher } from './ThemeSwitcher'
import { cn } from '@/lib/utils'

export function UserDropdown() {
  const { user } = useAuthStore()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    await logoutMutation.mutateAsync()
    navigate('/login')
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-hover transition-colors"
      >
        <Avatar className="h-7 w-7">
          <AvatarImage src={getServerUrl(user?.profileImage)} />
          <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className={cn('h-3.5 w-3.5 text-text-secondary transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-surface border border-border rounded-xl shadow-dropdown animate-slide-down z-50 overflow-hidden">
          <div className="p-3 border-b border-border">
            <p className="text-sm font-medium truncate">{user?.username}</p>
            <p className="text-xs text-text-secondary truncate">{user?.email}</p>
          </div>

          <div className="p-1">
            <Link
              to="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-surface-hover transition-colors"
            >
              <User className="h-4 w-4 text-text-secondary" />
              Profile
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-surface-hover transition-colors"
            >
              <BookOpen className="h-4 w-4 text-text-secondary" />
              Dashboard
            </Link>
            <Link
              to="/leaderboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-surface-hover transition-colors"
            >
              <Trophy className="h-4 w-4 text-text-secondary" />
              Leaderboard
            </Link>
            <Link
              to="/profile/edit"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg hover:bg-surface-hover transition-colors"
            >
              <Settings className="h-4 w-4 text-text-secondary" />
              Settings
            </Link>
          </div>

          <div className="border-t border-border p-2">
            <ThemeSwitcher className="w-full" />
          </div>

          <div className="border-t border-border p-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-sm rounded-lg text-error hover:bg-error/5 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
