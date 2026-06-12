import { cn } from '@/lib/utils'

type StatusVariant = 'active' | 'inactive' | 'published' | 'draft' | 'verified' | 'pending' | 'admin' | 'user' | 'easy' | 'medium' | 'hard'

interface StatusBadgeProps {
  variant: StatusVariant
  label?: string
  className?: string
}

const variantStyles: Record<StatusVariant, string> = {
  active: 'bg-success/10 text-success border-success/20',
  inactive: 'bg-error/10 text-error border-error/20',
  published: 'bg-success/10 text-success border-success/20',
  draft: 'bg-warning/10 text-warning border-warning/20',
  verified: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  admin: 'bg-primary/10 text-primary border-primary/20',
  user: 'bg-muted text-text-secondary border-border',
  easy: 'bg-success/10 text-success border-success/20',
  medium: 'bg-warning/10 text-warning border-warning/20',
  hard: 'bg-error/10 text-error border-error/20',
}

const defaultLabels: Record<StatusVariant, string> = {
  active: 'Active',
  inactive: 'Inactive',
  published: 'Published',
  draft: 'Draft',
  verified: 'Verified',
  pending: 'Pending',
  admin: 'Admin',
  user: 'User',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border',
        variantStyles[variant],
        className,
      )}
    >
      <span className={cn(
        'h-1.5 w-1.5 rounded-full',
        variant === 'active' && 'bg-success',
        variant === 'inactive' && 'bg-error',
        variant === 'published' && 'bg-success',
        variant === 'draft' && 'bg-warning',
        variant === 'verified' && 'bg-success',
        variant === 'pending' && 'bg-warning',
      )} />
      {label || defaultLabels[variant]}
    </span>
  )
}
