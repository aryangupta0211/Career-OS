import { type HTMLAttributes, type ReactNode } from 'react'

export type BadgeVariant =
  | 'wishlist'
  | 'applied'
  | 'assessment'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'violet'
  | 'blue'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'

export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
  icon?: ReactNode
}

export function Badge({
  variant = 'neutral',
  size = 'md',
  dot = false,
  icon,
  children,
  className = '',
  ...props
}: BadgeProps) {
  const sizeClasses = {
    sm: 'text-[10px] py-0.5 px-2 gap-1 font-semibold',
    md: 'text-xs py-1 px-2.5 gap-1.5 font-semibold',
  }[size]

  const variantStyles: Record<BadgeVariant, { container: string; dot: string }> = {
    wishlist: {
      container: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border border-[#8B5CF6]/35',
      dot: 'bg-[#8B5CF6]',
    },
    applied: {
      container: 'bg-[#3B82F6]/15 text-[#93C5FD] border border-[#3B82F6]/35',
      dot: 'bg-[#3B82F6]',
    },
    assessment: {
      container: 'bg-[#F59E0B]/15 text-[#FDE68A] border border-[#F59E0B]/35',
      dot: 'bg-[#F59E0B]',
    },
    interview: {
      container: 'bg-[#10B981]/15 text-[#A7F3D0] border border-[#10B981]/35',
      dot: 'bg-[#10B981]',
    },
    offer: {
      container: 'bg-[#EC4899]/15 text-[#FBCFE8] border border-[#EC4899]/35',
      dot: 'bg-[#EC4899]',
    },
    rejected: {
      container: 'bg-[#EF4444]/15 text-[#FECACA] border border-[#EF4444]/35',
      dot: 'bg-[#EF4444]',
    },
    violet: {
      container: 'bg-[#885CF6]/20 text-[#D8B4FE] border border-[#885CF6]/35',
      dot: 'bg-[#885CF6]',
    },
    blue: {
      container: 'bg-[#6386F1]/20 text-[#BAE6FD] border border-[#6386F1]/35',
      dot: 'bg-[#6386F1]',
    },
    success: {
      container: 'bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30',
      dot: 'bg-[#10B981]',
    },
    warning: {
      container: 'bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30',
      dot: 'bg-[#F59E0B]',
    },
    error: {
      container: 'bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30',
      dot: 'bg-[#EF4444]',
    },
    neutral: {
      container: 'bg-[#1F1F2E] text-[#A1A1AA] border border-[#292936]',
      dot: 'bg-[#71717A]',
    },
  }

  const current = variantStyles[variant] || variantStyles.neutral

  return (
    <span
      className={`inline-flex items-center rounded-full leading-none whitespace-nowrap select-none transition-colors ${current.container} ${sizeClasses} ${className}`}
      {...props}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dot}`} aria-hidden="true" />}
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      {children}
    </span>
  )
}
