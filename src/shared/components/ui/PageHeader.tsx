import { type ReactNode } from 'react'

export interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 ${className}`}>
      <div className="flex flex-col gap-1 text-left">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F3FF] tracking-tight font-display">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-2xl mt-0.5">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  )
}
