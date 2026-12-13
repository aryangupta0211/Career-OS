import { type HTMLAttributes, useState } from 'react'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  name?: string
  size?: AvatarSize
  status?: 'online' | 'offline' | 'busy'
}

export function Avatar({
  src,
  alt = '',
  name = '',
  size = 'md',
  status,
  className = '',
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = useState(false)

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm font-semibold',
    lg: 'w-12 h-12 text-base font-bold',
    xl: 'w-16 h-16 text-xl font-bold',
  }[size]

  const statusSize = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  }[size]

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || (alt ? alt.slice(0, 2).toUpperCase() : '?')

  return (
    <div className={`relative inline-flex shrink-0 select-none ${className}`} {...props}>
      <div
        className={`${sizeClasses} rounded-full flex items-center justify-center overflow-hidden border border-[#292936] bg-[#1F1F2E] text-[#C4B5FD] shadow-sm`}
      >
        {src && !imageError ? (
          <img
            src={src}
            alt={alt || name}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      {status && (
        <span
          className={`absolute bottom-0 right-0 ${statusSize} rounded-full ring-2 ring-[#09090F] ${
            status === 'online' ? 'bg-[#10B981]' : status === 'busy' ? 'bg-[#EF4444]' : 'bg-[#71717A]'
          }`}
          aria-hidden="true"
        />
      )}
    </div>
  )
}
