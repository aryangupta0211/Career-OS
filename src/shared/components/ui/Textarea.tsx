import { forwardRef, type TextareaHTMLAttributes } from 'react'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
  error?: string
  containerClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label,
  helperText,
  error,
  className = '',
  containerClassName = '',
  id,
  disabled,
  rows = 3,
  ...props
}, ref) => {
  const textareaId = id || (label ? `textarea-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)

  return (
    <div className={`flex flex-col gap-1.5 w-full text-left ${containerClassName}`}>
      {label && (
        <label htmlFor={textareaId} className="text-xs font-semibold text-[#A1A1AA] select-none">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        disabled={disabled}
        className={`w-full p-3 bg-[#10101A] border rounded-lg text-sm text-[#F5F3FF] placeholder-[#71717A] transition-all duration-200 outline-none resize-y
          ${error
            ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/25'
            : 'border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 hover:border-[#3D3D4E]'
          }
          disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#0B0B12] ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-[#F87171]">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#71717A]">{helperText}</p>
      ) : null}
    </div>
  )
})

Textarea.displayName = 'Textarea'
