import { Link } from 'react-router-dom'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { KPICard } from '@/components/admin/KPICard'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminDashboardStats } from '@/hooks/use-admin'
import { useAdminUsers } from '@/hooks/use-admin'
import { useAdminQuizzes } from '@/hooks/use-admin'
import {
  Users,
  BookOpen,
  Trophy,
  Activity,
  CheckCircle,
  AlertCircle,
  Plus,
  UserPlus,
} from 'lucide-react'

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-surface border border-border rounded-xl p-5 space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface border border-border rounded-xl p-5">
          <Skeleton className="h-5 w-32 mb-4" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-3/4" />
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <Skeleton className="h-5 w-28 mb-4" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-2/3" />
        </div>
      </div>
    </div>
  )
}

export function AdminDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useAdminDashboardStats()
  const { data: users } = useAdminUsers()
  const { data: quizzes } = useAdminQuizzes()

  if (statsLoading) {
    return (
      <AdminLayout>
        <DashboardSkeleton />
      </AdminLayout>
    )
  }

  const pendingUsers = users?.filter((u) => !u.isActive) || []
  const pendingQuizzes = quizzes?.filter((q) => !q.isPublished) || []

  return (
    <AdminLayout>
      {/* Welcome section */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-1">Welcome back</h2>
        <p className="text-sm text-text-secondary">Here's what's happening on your platform today.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard
          label="Total Users"
          value={stats?.totalUsers ?? 0}
          icon={<Users className="h-4 w-4" />}
          trend={{ value: 12, positive: true }}
          subtitle={`${stats?.activeUsers ?? 0} active`}
        />
        <KPICard
          label="Active Users"
          value={stats?.activeUsers ?? 0}
          icon={<Activity className="h-4 w-4" />}
          trend={{ value: 8, positive: true }}
        />
        <KPICard
          label="Total Quizzes"
          value={stats?.totalQuizzes ?? 0}
          icon={<BookOpen className="h-4 w-4" />}
          trend={{ value: 5, positive: true }}
          subtitle={`${quizzes?.filter(q => q.isPublished).length ?? 0} published`}
        />
        <KPICard
          label="Total Attempts"
          value={stats?.totalAttempts ?? 0}
          icon={<Trophy className="h-4 w-4" />}
          trend={{ value: 24, positive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/admin/users"
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                  <UserPlus className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Manage Users</p>
                  <p className="text-xs text-text-secondary">{pendingUsers.length} pending</p>
                </div>
              </Link>
              <Link
                to="/admin/quizzes"
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                  <CheckCircle className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Moderate Quizzes</p>
                  <p className="text-xs text-text-secondary">{pendingQuizzes.length} to review</p>
                </div>
              </Link>
              <Link
                to="/admin/categories"
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
              >
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                  <Plus className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Add Category</p>
                  <p className="text-xs text-text-secondary">Organize quizzes</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Recent Activity / Platform Feed */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Recent Activity</h3>
              <span className="text-xs text-text-secondary flex items-center gap-1">
                View all
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-success/10 flex items-center justify-center shrink-0 mt-0.5">
                  <UserPlus className="h-4 w-4 text-success" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">New user registered</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">
                    A new account was created on the platform
                  </p>
                  <p className="text-[10px] text-text-secondary/60 mt-0.5">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">New quiz created</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">
                    A quiz was submitted for review
                  </p>
                  <p className="text-[10px] text-text-secondary/60 mt-0.5">15 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Trophy className="h-4 w-4 text-warning" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">Quiz completed</span>
                    <span className="text-text-secondary"> — User scored 85%</span>
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">
                    A user completed a quiz attempt
                  </p>
                  <p className="text-[10px] text-text-secondary/60 mt-0.5">1 hour ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6">
          {/* Pending moderation */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Needs Attention</h3>
              <AlertCircle className="h-4 w-4 text-warning" />
            </div>
            <div className="space-y-3">
              <Link to="/admin/users" className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-error/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-error" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Inactive Users</p>
                    <p className="text-xs text-text-secondary">Require activation</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-error">{pendingUsers.length}</span>
              </Link>
              <Link to="/admin/quizzes" className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Unpublished Quizzes</p>
                    <p className="text-xs text-text-secondary">Awaiting moderation</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-warning">{pendingQuizzes.length}</span>
              </Link>
            </div>
          </div>

          {/* Platform health */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4">Platform Health</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-text-secondary">Active users</span>
                  <span className="font-medium">
                    {stats?.activeUsers && stats?.totalUsers
                      ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-success transition-all"
                    style={{
                      width: `${stats?.activeUsers && stats?.totalUsers
                        ? (stats.activeUsers / stats.totalUsers) * 100
                        : 0}%`
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-text-secondary">Published quizzes</span>
                  <span className="font-medium">
                    {quizzes && quizzes.length > 0
                      ? Math.round((quizzes.filter(q => q.isPublished).length / quizzes.length) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${quizzes && quizzes.length > 0
                        ? (quizzes.filter(q => q.isPublished).length / quizzes.length) * 100
                        : 0}%`
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top quiz */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4">Top Quiz</h3>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-warning/10 flex items-center justify-center">
                <Trophy className="h-4.5 w-4.5 text-warning" />
              </div>
              <div>
                <p className="text-sm font-medium">Most Popular</p>
                <p className="text-xs text-text-secondary">Check analytics for details</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <span className="flex items-center justify-center gap-1.5 text-xs text-text-secondary w-full">
                View full analytics
              </span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
