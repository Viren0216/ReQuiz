import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useProfile } from '@/hooks/use-profile'
import { Link } from 'react-router-dom'
import { Edit, Mail, Calendar, Shield, Award } from 'lucide-react'
import { MainLayout } from '@/components/MainLayout'
import { PageHeader } from '@/components/PageHeader'
import { getServerUrl } from '@/lib/api'

export const ProfilePage = () => {
  const { data: user, isLoading, error } = useProfile()

  if (isLoading) {
    return (
      <MainLayout maxWidth="sm">
        <div className="max-w-2xl mx-auto">
          <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </MainLayout>
    )
  }

  if (error || !user) {
    return (
      <MainLayout maxWidth="sm">
        <div className="text-center py-16">
          <p className="text-sm text-error">Failed to load profile</p>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout maxWidth="sm">
      <div className="max-w-2xl mx-auto">
        <PageHeader
          title="Profile"
          description="Your account information"
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/profile/edit">
                <Edit className="h-3.5 w-3.5 mr-1.5" />
                Edit profile
              </Link>
            </Button>
          }
        />

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-16 w-16">
                <AvatarImage src={getServerUrl(user.profileImage)} />
                <AvatarFallback className="bg-primary/10 text-primary text-lg font-semibold">
                  {user.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h2 className="text-xl font-semibold">{user.username}</h2>
                  {user.role === 'ADMIN' && (
                    <Badge variant="secondary" className="text-[10px]">Admin</Badge>
                  )}
                </div>
                <p className="text-sm text-text-secondary">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <Mail className="h-4 w-4 text-text-secondary" />
                <div>
                  <p className="text-xs text-text-secondary">Email</p>
                  <p className="text-sm font-medium">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <Shield className="h-4 w-4 text-text-secondary" />
                <div>
                  <p className="text-xs text-text-secondary">Status</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`h-2 w-2 rounded-full ${user.isActive ? 'bg-success' : 'bg-error'}`} />
                    <span className="text-sm font-medium">{user.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <Award className="h-4 w-4 text-text-secondary" />
                <div>
                  <p className="text-xs text-text-secondary">Points</p>
                  <p className="text-sm font-medium">{user.totalPoints ?? 0}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted">
                <Calendar className="h-4 w-4 text-text-secondary" />
                <div>
                  <p className="text-xs text-text-secondary">Joined</p>
                  <p className="text-sm font-medium">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
