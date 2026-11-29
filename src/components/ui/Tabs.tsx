import { type ReactNode } from 'react'

export interface TabItem {
  id: string
  label: string
  icon?: ReactNode
  badge?: string | number
}

export interface TabsProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (id: string) => void
  variant?: 'pills' | 'underline'
  className?: string
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'pills',
  className = '',
}: TabsProps) {
  if (variant === 'underline') {
    return (
      <div className={`flex border-b border-[#292936] gap-2 ${className}`} role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`flex items-center gap-2 py-3 px-4 text-sm font-semibold border-b-2 transition-all duration-150 cursor-pointer -mb-px
                ${isActive
                  ? 'border-[#885CF6] text-[#F5F3FF]'
                  : 'border-transparent text-[#71717A] hover:text-[#A1A1AA] hover:border-[#292936]'
                }`}
            >
              {tab.icon && <span className="inline-flex shrink-0">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                  isActive ? 'bg-[#885CF6]/30 text-[#C4B5FD]' : 'bg-[#1F1F2E] text-[#71717A]'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div className={`inline-flex p-1 bg-[#10101A] border border-[#292936] rounded-xl gap-1 ${className}`} role="tablist">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 py-1.5 px-3.5 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer
              ${isActive
                ? 'bg-[#171722] text-[#F5F3FF] border border-[#885CF6]/40 shadow-[0_2px_10px_rgba(136,92,246,0.25)]'
                : 'text-[#71717A] hover:text-[#A1A1AA] hover:bg-white/[0.03]'
              }`}
          >
            {tab.icon && <span className="inline-flex shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                isActive ? 'bg-[#885CF6]/30 text-[#C4B5FD]' : 'bg-[#1F1F2E] text-[#71717A]'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
