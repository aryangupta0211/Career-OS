import { type HTMLAttributes } from 'react'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular'
  width?: string | number
  height?: string | number
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  className = '',
  style,
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: 'h-4 w-full rounded',
    circular: 'rounded-full shrink-0',
    rectangular: 'rounded-xl',
  }[variant]

  const customStyle = {
    width: width !== undefined ? width : undefined,
    height: height !== undefined ? height : undefined,
    ...style,
  }

  return (
    <div
      className={`animate-pulse bg-[#1F1F2E]/80 border border-[#292936]/40 ${variantClasses} ${className}`}
      style={customStyle}
      aria-hidden="true"
      {...props}
    />
  )
}
