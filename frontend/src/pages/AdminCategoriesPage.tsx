import { useState } from 'react'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '@/hooks/use-admin'
import { Tags, Plus, Edit2, Trash2, Check, X, Hash } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export function AdminCategoriesPage() {
  const { data: categories, isLoading } = useAdminCategories()
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const [isAdding, setIsAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [actionId, setActionId] = useState<number | null>(null)

  const resetForm = () => {
    setNewName('')
    setNewDesc('')
    setIsAdding(false)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setActionId(-1)
    try {
      await createMutation.mutateAsync({ name: newName.trim(), description: newDesc.trim() || undefined })
      toast.success('Category created')
      resetForm()
    } catch {
      toast.error('Failed to create category')
    } finally {
      setActionId(null)
    }
  }

  const handleUpdate = async (id: number) => {
    if (!editName.trim()) return
    setActionId(id)
    try {
      await updateMutation.mutateAsync({
        categoryId: id,
        name: editName.trim(),
        description: editDesc.trim() || undefined,
      })
      toast.success('Category updated')
      setEditingId(null)
    } catch {
      toast.error('Failed to update category')
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this category? This cannot be undone.')) return
    setActionId(id)
    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Category deleted')
    } catch {
      toast.error('Failed to delete category')
    } finally {
      setActionId(null)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold">Categories</h2>
            <p className="text-sm text-text-secondary">
              {categories ? `${categories.length} categories` : 'Loading...'}
            </p>
          </div>
          <Button size="sm" onClick={() => setIsAdding(!isAdding)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Category
          </Button>
        </div>

        {/* Add form */}
        {isAdding && (
          <form onSubmit={handleCreate} className="bg-surface border border-border rounded-xl p-4 mb-6 animate-slide-down">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium text-text-secondary mb-1 block">Name *</label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Science"
                  className="h-9 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-text-secondary mb-1 block">Description</label>
                <Input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Optional description"
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" disabled={!newName.trim() || actionId === -1}>
                {actionId === -1 ? 'Creating...' : 'Create'}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* Categories list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-xl p-4">
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-4 w-48" />
            </div>
          ))}
        </div>
      ) : categories && categories.length > 0 ? (
        <div className="space-y-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={cn(
                'bg-surface border border-border rounded-xl p-4 transition-all',
                editingId === cat.id ? 'ring-1 ring-primary/20' : 'hover:shadow-card',
              )}
            >
              {editingId === cat.id ? (
                /* Edit mode */
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-medium text-text-secondary mb-1 block">Name</label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-9 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-text-secondary mb-1 block">Description</label>
                      <Input
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="h-9 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => handleUpdate(cat.id)} disabled={!editName.trim() || actionId === cat.id}>
                      <Check className="h-3.5 w-3.5 mr-1" />
                      {actionId === cat.id ? 'Saving...' : 'Save'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      <X className="h-3.5 w-3.5 mr-1" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                /* View mode */
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Hash className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{cat.name}</p>
                      <p className="text-xs text-text-secondary truncate">{cat.description || 'No description'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingId(cat.id)
                        setEditName(cat.name)
                        setEditDesc(cat.description || '')
                      }}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(cat.id)}
                      disabled={actionId === cat.id}
                      className="text-error hover:text-error hover:bg-error/5"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-xl p-12 text-center">
          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Tags className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="font-medium mb-1">No categories yet</h3>
          <p className="text-sm text-text-secondary mb-4">Create your first category to organize quizzes.</p>
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Category
          </Button>
        </div>
      )}
    </AdminLayout>
  )
}
