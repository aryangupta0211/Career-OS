import { forwardRef, type InputHTMLAttributes } from 'react'
import { Search, X } from 'lucide-react'

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void
  showShortcut?: boolean
  shortcutKey?: string
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(({
  value,
  onClear,
  showShortcut = true,
  shortcutKey = 'Ctrl+K',
  placeholder = 'Search...',
  className = '',
  ...props
}, ref) => {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <Search className="absolute left-3 w-4 h-4 text-[#71717A] pointer-events-none" />
      <input
        ref={ref}
        type="text"
        value={value}
        placeholder={placeholder}
        className="w-full h-10 pl-9 pr-14 bg-[#10101A] border border-[#292936] rounded-xl text-xs sm:text-sm text-[#F5F3FF] placeholder-[#71717A] outline-none transition-all duration-150 focus:border-[#885CF6] focus:ring-2 focus:ring-[#885CF6]/25 hover:border-[#3D3D4E]"
        {...props}
      />
      <div className="absolute right-2.5 flex items-center gap-1.5">
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="p-1 text-[#71717A] hover:text-[#F5F3FF] rounded transition-colors"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {showShortcut && !value && (
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[#A1A1AA] bg-[#171722] border border-[#292936] rounded">
            {shortcutKey}
          </kbd>
        )}
      </div>
    </div>
  )
})

SearchInput.displayName = 'SearchInput'
