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
      <Search className="absolute left-3 w-4 h-4 text-[var(--subtle)] pointer-events-none" />
      <input
        ref={ref}
        type="text"
        value={value}
        placeholder={placeholder}
        className="w-full h-10 pl-9 pr-14 bg-[var(--surface)] border border-[var(--line)] rounded-xl text-xs sm:text-sm text-[var(--ink)] placeholder-[var(--subtle)] outline-none transition-all duration-150 focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--focus)] hover:border-[var(--muted)]"
        {...props}
      />
      <div className="absolute right-2.5 flex items-center gap-1.5">
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="p-1 text-[var(--subtle)] hover:text-[var(--ink)] rounded transition-colors"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {showShortcut && !value && (
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted)] bg-[var(--surface-muted)] border border-[var(--line)] rounded">
            {shortcutKey}
          </kbd>
        )}
      </div>
    </div>
  )
})

SearchInput.displayName = 'SearchInput'
