import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectChangeEvent {
  target: {
    value: string
    name?: string
  }
}

export interface SelectProps {
  label?: string
  helperText?: string
  error?: string
  leftIcon?: ReactNode
  options?: SelectOption[]
  children?: ReactNode
  value?: string
  defaultValue?: string
  onChange?: (event: SelectChangeEvent) => void
  onValueChange?: (value: string) => void
  name?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  size?: 'sm' | 'md'
  className?: string
  containerClassName?: string
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

function extractOptionsFromChildren(children: ReactNode): SelectOption[] {
  const result: SelectOption[] = []
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return
    if (child.type === 'option') {
      const element = child as ReactElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>
      const text = typeof element.props.children === 'string'
        ? element.props.children
        : Array.isArray(element.props.children)
          ? element.props.children.map((part) => (typeof part === 'string' || typeof part === 'number' ? String(part) : '')).join('')
          : String(element.props.children ?? '')
      const value = element.props.value !== undefined ? String(element.props.value) : text
      result.push({
        value,
        label: text,
        disabled: Boolean(element.props.disabled),
      })
    } else if (typeof child.type === 'symbol') {
      // React.Fragment
      const fragment = child as ReactElement<{ children?: ReactNode }>
      result.push(...extractOptionsFromChildren(fragment.props.children))
    }
  })
  return result
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(({
  label,
  helperText,
  error,
  leftIcon,
  options,
  children,
  value,
  defaultValue,
  onChange,
  onValueChange,
  name,
  id,
  placeholder = 'Select an option',
  disabled = false,
  size = 'md',
  className = '',
  containerClassName = '',
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}, ref) => {
  const generatedId = useId()
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : `select-${generatedId}`)
  const labelId = label ? `${selectId}-label` : undefined
  const listboxId = `${selectId}-listbox`

  const resolvedOptions = useMemo(
    () => (options ? options : extractOptionsFromChildren(children)),
    [options, children],
  )

  const isControlled = value !== undefined
  const [internalValue, setInternalValue] = useState<string>(() => {
    if (defaultValue !== undefined) return defaultValue
    return resolvedOptions.find((opt) => !opt.disabled)?.value ?? ''
  })
  const currentValue = isControlled ? value : internalValue

  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  const selectedOption = resolvedOptions.find((opt) => opt.value === currentValue)

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  const commitValue = (nextValue: string) => {
    if (!isControlled) setInternalValue(nextValue)
    onValueChange?.(nextValue)
    onChange?.({ target: { value: nextValue, name } })
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const moveHighlight = (direction: 1 | -1 | 'first' | 'last') => {
    if (!resolvedOptions.length) return
    if (direction === 'first') {
      const idx = resolvedOptions.findIndex((o) => !o.disabled)
      setHighlightedIndex(idx)
      return
    }
    if (direction === 'last') {
      for (let i = resolvedOptions.length - 1; i >= 0; i--) {
        if (!resolvedOptions[i]?.disabled) {
          setHighlightedIndex(i)
          return
        }
      }
      return
    }
    let idx = highlightedIndex
    for (let step = 0; step < resolvedOptions.length; step++) {
      idx = (idx + direction + resolvedOptions.length) % resolvedOptions.length
      if (!resolvedOptions[idx]?.disabled) {
        setHighlightedIndex(idx)
        return
      }
    }
  }

  const openMenu = () => {
    if (disabled) return
    const selectedIdx = resolvedOptions.findIndex((o) => o.value === currentValue && !o.disabled)
    const firstEnabled = resolvedOptions.findIndex((o) => !o.disabled)
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : firstEnabled)
    setIsOpen(true)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (!isOpen) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault()
        openMenu()
      }
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveHighlight(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveHighlight(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      moveHighlight('first')
    } else if (event.key === 'End') {
      event.preventDefault()
      moveHighlight('last')
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const option = resolvedOptions[highlightedIndex]
      if (option && !option.disabled) commitValue(option.value)
    } else if (event.key === 'Tab') {
      setIsOpen(false)
    }
  }

  const sizeClasses = size === 'sm'
    ? 'h-9 px-3 pr-8 text-xs rounded-lg'
    : 'h-10 px-3.5 pr-9 text-sm rounded-lg'

  return (
    <div ref={rootRef} className={`relative flex flex-col gap-1.5 text-left ${containerClassName}`}>
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className="text-xs font-semibold text-[var(--muted)] select-none"
        >
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={currentValue} />}
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3 flex items-center pointer-events-none text-[var(--subtle)]">
            {leftIcon}
          </div>
        )}
        <button
          ref={(node) => {
            triggerRef.current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          id={selectId}
          type="button"
          role="combobox"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-labelledby={labelId}
          aria-label={!labelId ? ariaLabel : undefined}
          aria-invalid={ariaInvalid ?? Boolean(error)}
          aria-describedby={ariaDescribedBy}
          aria-activedescendant={isOpen && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined}
          onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
          onKeyDown={handleKeyDown}
          className={`w-full flex items-center justify-between text-left ${sizeClasses} ${leftIcon ? 'pl-9' : ''} bg-[var(--surface)] border text-[var(--ink)] transition-all duration-150 outline-none cursor-pointer
            ${error
              ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-2 focus:ring-[#EF4444]/25'
              : 'border-[var(--line)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--focus)] hover:border-[var(--muted)]'
            }
            disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[var(--surface-muted)] ${className}`}
        >
          <span className={`truncate ${selectedOption ? 'text-[var(--ink)]' : 'text-[var(--subtle)]'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 ml-2 text-[var(--subtle)] transition-transform duration-150 ${isOpen ? 'rotate-180 text-[var(--accent)]' : ''}`}
          />
        </button>
      </div>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          aria-label={!labelId ? ariaLabel : undefined}
          className="ui-select-menu absolute left-0 top-[calc(100%+6px)] z-[60] w-full min-w-[180px] max-h-60 overflow-y-auto p-1.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-[var(--shadow-elevated)]"
        >
          {resolvedOptions.map((opt, index) => {
            const isSelected = opt.value === currentValue
            const isHighlighted = index === highlightedIndex
            return (
              <li
                key={`${opt.value}-${index}`}
                id={`${listboxId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={opt.disabled || undefined}
                onMouseEnter={() => { if (!opt.disabled) setHighlightedIndex(index) }}
                onMouseDown={(event) => {
                  event.preventDefault()
                  if (!opt.disabled) commitValue(opt.value)
                }}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors select-none
                  ${opt.disabled
                    ? 'opacity-45 cursor-not-allowed text-[var(--subtle)]'
                    : 'cursor-pointer'
                  }
                  ${isSelected
                    ? 'bg-[var(--accent)]/15 text-[var(--accent)] font-semibold'
                    : isHighlighted
                      ? 'bg-[var(--surface-interactive)] text-[var(--ink)]'
                      : 'text-[var(--ink)] hover:bg-[var(--surface-interactive)]'
                  }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />}
              </li>
            )
          })}
        </ul>
      )}

      {error ? (
        <p className="text-xs font-medium text-[var(--danger)]">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-[var(--subtle)]">{helperText}</p>
      ) : null}
    </div>
  )
})

Select.displayName = 'Select'
