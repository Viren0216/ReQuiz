import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'
import type { ReactNode } from 'react'

interface KPICardProps {
  label: string
  value: string | number
  icon?: ReactNode
  trend?: { value: number; positive: boolean }
  subtitle?: string
  className?: string
}

export function KPICard({ label, value, icon, trend, subtitle, className }: KPICardProps) {
  return (
    <div className={cn('bg-surface border border-border rounded-xl p-5 transition-all duration-200 hover:shadow-card', className)}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-text-secondary uppercase tracking-wider">{label}</span>
        {icon && (
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold tracking-tight">{value}</span>
        {trend && (
          <span className={cn(
            'flex items-center gap-0.5 text-xs font-medium mb-0.5',
            trend.positive ? 'text-success' : 'text-error',
          )}>
            {trend.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      {subtitle && (
        <p className="text-xs text-text-secondary mt-1">{subtitle}</p>
      )}
    </div>
  )
}
