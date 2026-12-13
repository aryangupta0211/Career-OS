import { forwardRef, type SelectHTMLAttributes, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: ReactNode
  options?: SelectOption[]
  containerClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  helperText,
  error,
  leftIcon,
  options,
  children,
  className = '',
  containerClassName = '',
  id,
  disabled,
  ...props
}, ref) => {
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)

  return (
    <div className={`flex flex-col gap-1.5 w-full text-left ${containerClassName}`}>
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-[#A1A1AA] select-none">
          {label}
        </label>
      )}
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-[#71717A]">
            {leftIcon}
          </div>
        )}
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          className={`w-full h-10 px-3.5 pr-9 ${leftIcon ? 'pl-9' : ''} bg-[#10101A] border rounded-lg text-sm text-[#F5F3FF] transition-all duration-200 outline-none appearance-none cursor-pointer
            ${error
              ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/25'
              : 'border-[#292936] focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/30 hover:border-[#3D3D4E]'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#0B0B12] ${className}`}
          {...props}
        >
          {options ? options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-[#10101A] text-[#F5F3FF]">
              {opt.label}
            </option>
          )) : children}
        </select>
        <div className="absolute right-3 flex items-center pointer-events-none text-[#71717A]">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
      {error ? (
        <p className="text-xs font-medium text-[#F87171]">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[#71717A]">{helperText}</p>
      ) : null}
    </div>
  )
})

Select.displayName = 'Select'
