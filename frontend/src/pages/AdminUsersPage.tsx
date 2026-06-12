import { useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { SearchBar } from '@/components/SearchBar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminUsers, useUpdateUserStatus } from '@/hooks/use-admin'
import { Shield, ShieldOff, Users, ArrowUpDown } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

type SortField = 'username' | 'email' | 'role'
type SortDir = 'asc' | 'desc'

export function AdminUsersPage() {
  const { data: users, isLoading } = useAdminUsers()
  const updateStatusMutation = useUpdateUserStatus()
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState<SortField>('username')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const filtered = (users || [])
    .filter((u) => {
      if (!search) return true
      const q = search.toLowerCase()
      return (
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      const aVal = (a[sortField] || '').toString().toLowerCase()
      const bVal = (b[sortField] || '').toString().toLowerCase()
      return aVal.localeCompare(bVal) * dir
    })

  const handleToggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const handleToggleStatus = async (userId: number, currentStatus: boolean) => {
    try {
      await updateStatusMutation.mutateAsync({ userId, isActive: !currentStatus })
      toast.success(currentStatus ? 'User deactivated' : 'User activated')
    } catch {
      toast.error('Failed to update user status')
    }
  }

  const SortHeader = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleToggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text transition-colors"
    >
      {label}
      <ArrowUpDown className={cn(
        'h-3 w-3 transition-colors',
        sortField === field && 'text-primary',
      )} />
    </button>
  )

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold">Users</h2>
            <p className="text-sm text-text-secondary">
              {users ? `${users.length} total users` : 'Loading...'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name or email..."
            className="w-full sm:w-72"
          />
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-success" />
              {users?.filter(u => u.isActive).length} active
            </div>
            <span>·</span>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-error" />
              {users?.filter(u => !u.isActive).length} inactive
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-border last:border-0">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {/* Table header */}
          <div className="hidden md:flex items-center gap-4 px-4 py-3 border-b border-border bg-muted/50">
            <div className="w-10 shrink-0" />
            <div className="flex-1 min-w-0">
              <SortHeader field="username" label="Username" />
            </div>
            <div className="w-48 hidden lg:block">
              <SortHeader field="email" label="Email" />
            </div>
            <div className="w-24">
              <SortHeader field="role" label="Role" />
            </div>
            <div className="w-24 text-xs font-medium text-text-secondary">Status</div>
            <div className="w-24 text-right text-xs font-medium text-text-secondary">Actions</div>
          </div>

          {/* Table rows */}
          <div className="divide-y divide-border">
            {filtered.map((user) => (
              <div
                key={user.id}
                className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 px-4 py-3.5 hover:bg-surface-hover/50 transition-colors"
              >
                <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                      {user.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{user.username}</p>
                    <p className="text-xs text-text-secondary truncate md:hidden">{user.email}</p>
                  </div>
                  <p className="text-xs text-text-secondary w-48 hidden lg:block truncate">{user.email}</p>
                </div>
                <div className="flex items-center gap-3 md:gap-4">
                  <StatusBadge
                    variant={user.role === 'ADMIN' ? 'admin' : 'user'}
                    className="shrink-0"
                  />
                  <StatusBadge
                    variant={user.isActive ? 'active' : 'inactive'}
                    className="shrink-0"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleStatus(user.id, user.isActive)}
                      disabled={updateStatusMutation.isPending}
                      className={cn(
                        'text-xs h-8 px-2',
                        user.isActive ? 'text-error hover:text-error hover:bg-error/5' : 'text-success hover:text-success hover:bg-success/5',
                      )}
                    >
                      {user.isActive ? (
                        <ShieldOff className="h-3.5 w-3.5 mr-1" />
                      ) : (
                        <Shield className="h-3.5 w-3.5 mr-1" />
                      )}
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-xl p-12 text-center">
          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Users className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="font-medium mb-1">No users found</h3>
          <p className="text-sm text-text-secondary">
            {search ? 'Try a different search term' : 'No users have registered yet'}
          </p>
        </div>
      )}
    </AdminLayout>
  )
}
