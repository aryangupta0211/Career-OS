import { type ReactNode } from 'react'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 ${className}`}>
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#885CF6]/15 border border-[#885CF6]/30 text-[#C4B5FD] flex items-center justify-center mb-4 shadow-[0_0_20px_-3px_rgba(136,92,246,0.35)]">
          {icon}
        </div>
      )}
      <h3 className="text-base font-bold text-[#F5F3FF] mb-1.5">{title}</h3>
      {description && (
        <p className="text-xs text-[#A1A1AA] max-w-sm mb-5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  )
}
