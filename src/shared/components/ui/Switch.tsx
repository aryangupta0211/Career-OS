import { type InputHTMLAttributes } from 'react'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  description?: string
}

export function Switch({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
  id,
  ...props
}: SwitchProps) {
  const switchId = id || (label ? `switch-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined)

  return (
    <label
      htmlFor={switchId}
      className={`inline-flex items-center gap-3 cursor-pointer select-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <div className="relative">
        <input
          type="checkbox"
          id={switchId}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className={`w-11 h-6 rounded-full transition-colors duration-200 border
          ${checked ? 'bg-[#885CF6] border-[#885CF6] shadow-[0_0_12px_rgba(136,92,246,0.5)]' : 'bg-[#171722] border-[#292936]'}`}
        >
          <div
            className={`w-4 h-4 mt-0.5 ml-0.5 rounded-full bg-white transition-transform duration-200 shadow-sm
              ${checked ? 'translate-x-5' : 'translate-x-0'}`}
          />
        </div>
      </div>
      {(label || description) && (
        <div className="flex flex-col text-left">
          {label && <span className="text-sm font-semibold text-[#F5F3FF]">{label}</span>}
          {description && <span className="text-xs text-[#A1A1AA]">{description}</span>}
        </div>
      )}
    </label>
  )
}
