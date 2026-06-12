import { cn } from '@/lib/utils'

interface FilterOption {
  value: string
  label: string
}

interface FilterBarProps {
  options: FilterOption[]
  selected: string
  onChange: (value: string) => void
  className?: string
}

export function FilterBar({ options, selected, onChange, className }: FilterBarProps) {
  return (
    <div className={cn('flex items-center gap-1 p-1 rounded-lg bg-surface border border-border', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium rounded-md transition-all whitespace-nowrap',
            selected === option.value
              ? 'bg-background text-text shadow-sm'
              : 'text-text-secondary hover:text-text',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
