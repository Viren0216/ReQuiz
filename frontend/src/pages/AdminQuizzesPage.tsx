import { useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { SearchBar } from '@/components/SearchBar'
import { FilterBar } from '@/components/FilterBar'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminQuizzes, useModerateQuiz, useDeleteQuizAdmin } from '@/hooks/use-admin'
import { BookOpen, Trash2, Eye, EyeOff, User, Clock, BarChart3, ArrowUpDown } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
]

type SortField = 'title' | 'difficulty' | 'createdAt'
type SortDir = 'asc' | 'desc'

export function AdminQuizzesPage() {
  const { data: quizzes, isLoading } = useAdminQuizzes()
  const moderateMutation = useModerateQuiz()
  const deleteMutation = useDeleteQuizAdmin()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [actionId, setActionId] = useState<number | null>(null)

  const filtered = (quizzes || [])
    .filter((q) => {
      if (statusFilter === 'published') return q.isPublished
      if (statusFilter === 'draft') return !q.isPublished
      return true
    })
    .filter((q) => {
      if (!search) return true
      const s = search.toLowerCase()
      return (
        q.title.toLowerCase().includes(s) ||
        (q.description || '').toLowerCase().includes(s)
      )
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1
      if (sortField === 'title') return a.title.localeCompare(b.title) * dir
      if (sortField === 'difficulty') return a.difficulty.localeCompare(b.difficulty) * dir
      return (new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()) * dir
    })

  const handleToggleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortField(field); setSortDir('desc') }
  }

  const handleModerate = async (quizId: number, isPublished: boolean) => {
    setActionId(quizId)
    try {
      await moderateMutation.mutateAsync({ quizId, isPublished })
      toast.success(isPublished ? 'Quiz published' : 'Quiz unpublished')
    } catch {
      toast.error('Failed to update quiz')
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (quizId: number) => {
    if (!confirm('Delete this quiz permanently? This cannot be undone.')) return
    setActionId(quizId)
    try {
      await deleteMutation.mutateAsync(quizId)
      toast.success('Quiz deleted')
    } catch {
      toast.error('Failed to delete quiz')
    } finally {
      setActionId(null)
    }
  }

  const SortHeader = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => handleToggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text transition-colors"
    >
      {label}
      <ArrowUpDown className={cn('h-3 w-3', sortField === field && 'text-primary')} />
    </button>
  )

  const difficultyVariant = (d: string) => {
    if (d === 'EASY') return 'easy' as const
    if (d === 'MEDIUM') return 'medium' as const
    return 'hard' as const
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold">Quizzes</h2>
            <p className="text-sm text-text-secondary">
              {quizzes ? `${quizzes.length} total quizzes` : 'Loading...'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search quizzes..."
            className="w-full sm:w-64"
          />
          <FilterBar
            options={statusOptions}
            selected={statusFilter}
            onChange={setStatusFilter}
          />
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <span>{quizzes?.filter(q => q.isPublished).length ?? 0} published</span>
            <span>·</span>
            <span>{quizzes?.filter(q => !q.isPublished).length ?? 0} drafts</span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-border last:border-0">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {/* Header */}
          <div className="hidden md:flex items-center gap-4 px-4 py-3 border-b border-border bg-muted/50">
            <div className="w-9 shrink-0" />
            <div className="flex-1 min-w-0">
              <SortHeader field="title" label="Title" />
            </div>
            <div className="w-20">
              <SortHeader field="difficulty" label="Difficulty" />
            </div>
            <div className="w-24 text-xs font-medium text-text-secondary">Status</div>
            <div className="w-24 text-xs font-medium text-text-secondary">Questions</div>
            <div className="w-32 hidden lg:block text-xs font-medium text-text-secondary">Author</div>
            <div className="w-28 text-right text-xs font-medium text-text-secondary">Actions</div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-border">
            {filtered.map((quiz) => (
              <div
                key={quiz.id}
                className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 px-4 py-3.5 hover:bg-surface-hover/50 transition-colors"
              >
                <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{quiz.title}</p>
                    <p className="text-xs text-text-secondary truncate md:hidden">{quiz.description || ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                  <StatusBadge variant={difficultyVariant(quiz.difficulty)} className="shrink-0" />
                  <StatusBadge
                    variant={quiz.isPublished ? 'published' : 'draft'}
                    className="shrink-0"
                  />
                  <span className="text-xs text-text-secondary flex items-center gap-1 shrink-0">
                    <BarChart3 className="h-3 w-3" />
                    {quiz.questionCount ?? '-'}
                  </span>
                  <span className="text-xs text-text-secondary flex items-center gap-1 shrink-0 hidden lg:flex">
                    <Clock className="h-3 w-3" />
                    {quiz.timeLimitMinutes}m
                  </span>
                  {quiz.createdBy && (
                    <span className="text-xs text-text-secondary flex items-center gap-1 shrink-0 hidden lg:flex">
                      <User className="h-3 w-3" />
                      {quiz.createdBy.username}
                    </span>
                  )}
                  <div className="flex items-center gap-1 shrink-0 md:ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleModerate(quiz.id, !quiz.isPublished)}
                      disabled={actionId === quiz.id}
                      className="h-7 px-2 text-xs"
                    >
                      {quiz.isPublished ? (
                        <EyeOff className="h-3.5 w-3.5 mr-1" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 mr-1" />
                      )}
                      {quiz.isPublished ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(quiz.id)}
                      disabled={actionId === quiz.id}
                      className="h-7 px-2 text-xs text-error hover:text-error hover:bg-error/5"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Delete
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
            <BookOpen className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="font-medium mb-1">No quizzes found</h3>
          <p className="text-sm text-text-secondary">
            {search || statusFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'No quizzes have been created yet'}
          </p>
        </div>
      )}
    </AdminLayout>
  )
}
