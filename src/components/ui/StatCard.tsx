import { type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'

export interface StatCardProps {
  label: string
  value: string | number
  trend?: string
  trendSubtext?: string
  icon?: ReactNode
  tone?: 'violet' | 'blue' | 'green' | 'amber'
  highlighted?: boolean // Like "Interviews Scheduled" card in Ref 4
  onClick?: () => void
  className?: string
}

export function StatCard({
  label,
  value,
  trend,
  trendSubtext,
  icon,
  tone = 'violet',
  highlighted = false,
  onClick,
  className = '',
}: StatCardProps) {
  const toneClasses = {
    violet: 'bg-[#885CF6]/15 text-[#C4B5FD] border-[#885CF6]/30',
    blue: 'bg-[#6386F1]/15 text-[#93C5FD] border-[#6386F1]/30',
    green: 'bg-[#10B981]/15 text-[#A7F3D0] border-[#10B981]/30',
    amber: 'bg-[#F59E0B]/15 text-[#FDE68A] border-[#F59E0B]/30',
  }[tone]

  if (highlighted) {
    return (
      <div
        onClick={onClick}
        className={`p-5 rounded-2xl bg-[#885CF6] text-white shadow-[0_8px_30px_rgba(136,92,246,0.45)] border border-white/20 flex flex-col justify-between transition-all duration-200 ${
          onClick ? 'cursor-pointer hover:brightness-105 hover:-translate-y-0.5' : ''
        } ${className}`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-white/90">{label}</span>
          {icon && <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white">{icon}</div>}
        </div>
        <div>
          <div className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display mb-1">{value}</div>
          {trendSubtext && <div className="text-xs text-white/80 font-medium">{trendSubtext}</div>}
        </div>
      </div>
    )
  }

  return (
    <div
      onClick={onClick}
      className={`p-5 rounded-2xl bg-[#171722] border border-[#292936] flex flex-col justify-between transition-all duration-200 hover:border-[#885CF6]/40 hover:-translate-y-0.5 shadow-sm ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-[#A1A1AA]">{label}</span>
        {icon && (
          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${toneClasses}`}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <div className="flex items-baseline gap-2.5 mb-1">
          <span className="text-3xl sm:text-4xl font-extrabold text-[#F5F3FF] tracking-tight font-display">
            {value}
          </span>
          {trend && (
            <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-[#885CF6]/20 text-[#C4B5FD] border border-[#885CF6]/30">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {trend}
            </span>
          )}
        </div>
        {trendSubtext && (
          <div className="text-xs text-[#71717A] font-medium">{trendSubtext}</div>
        )}
      </div>
    </div>
  )
}
