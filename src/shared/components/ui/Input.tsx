import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  className = '',
  containerClassName = '',
  id,
  disabled,
  ...props
}, ref) => {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)

  return (
    <div className={`flex flex-col gap-1.5 w-full text-left ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-[var(--muted)] select-none">
          {label}
        </label>
      )}
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-[var(--subtle)]">
            {leftIcon}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          className={`w-full h-10 px-3.5 ${leftIcon ? 'pl-9' : ''} ${rightIcon ? 'pr-9' : ''} bg-[var(--surface)] border rounded-lg text-sm text-[var(--ink)] placeholder-[var(--subtle)] transition-all duration-200 outline-none
            ${error
              ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/25'
              : 'border-[var(--line)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--focus)] hover:border-[var(--muted)]'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] ${className}`}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 flex items-center text-[var(--subtle)]">
            {rightIcon}
          </div>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#F87171]">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#71717A]">{helperText}</p>
      ) : null}
    </div>
  )
})

Input.displayName = 'Input'
