import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Plus, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth-store'
import { UserDropdown } from './UserDropdown'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Browse', path: '/quizzes' },
  { label: 'Leaderboard', path: '/leaderboard' },
  { label: 'My Quizzes', path: '/my-quizzes' },
]

export function Header() {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-8">
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-base">ReQuiz</span>
            </Link>

            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-md transition-colors',
                      location.pathname === item.path || location.pathname.startsWith(item.path + '/')
                        ? 'bg-surface text-text font-medium'
                        : 'text-text-secondary hover:text-text hover:bg-surface-hover',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className={cn(
                      'px-3 py-1.5 text-sm rounded-md transition-colors',
                      location.pathname.startsWith('/admin')
                        ? 'bg-surface text-text font-medium'
                        : 'text-text-secondary hover:text-text hover:bg-surface-hover',
                    )}
                  >
                    Admin
                  </Link>
                )}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Button size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/create-quiz">
                    <Plus className="h-4 w-4 mr-1" />
                    Create Quiz
                  </Link>
                </Button>
                <UserDropdown />
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">Get started</Link>
                </Button>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden h-8 w-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-text hover:bg-surface-hover"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && isAuthenticated && (
        <div className="md:hidden border-t border-border bg-surface/95 backdrop-blur-xl animate-slide-down">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block px-3 py-2 text-sm rounded-lg transition-colors',
                  location.pathname === item.path
                    ? 'bg-background text-text font-medium'
                    : 'text-text-secondary hover:text-text hover:bg-background',
                )}
              >
                {item.label}
              </Link>
            ))}
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'block px-3 py-2 text-sm rounded-lg transition-colors',
                  location.pathname.startsWith('/admin')
                    ? 'bg-background text-text font-medium'
                    : 'text-text-secondary hover:text-text hover:bg-background',
                )}
              >
                Admin
              </Link>
            )}
            <div className="pt-2 border-t border-border">
              <Button size="sm" className="w-full" asChild>
                <Link to="/create-quiz" onClick={() => setMobileOpen(false)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Create Quiz
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
