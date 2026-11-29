import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CheckSquare,
  FolderArchive,
  Menu,
} from 'lucide-react'

interface MobileNavProps {
  onOpenMenu: () => void
  taskCount?: number
}

export function MobileNav({ onOpenMenu, taskCount = 0 }: MobileNavProps) {
  const navItems = [
    { label: 'Overview', to: '/', icon: LayoutDashboard },
    { label: 'Applications', to: '/applications', icon: BriefcaseBusiness },
    { label: 'Tasks', to: '/tasks', icon: CheckSquare, count: taskCount },
    { label: 'Vault', to: '/vault', icon: FolderArchive },
  ]

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#10101A]/95 backdrop-blur-lg border-t border-[#1E1E2C] px-3 py-2 flex items-center justify-around safe-area-bottom"
      aria-label="Mobile Navigation"
    >
      {navItems.map(({ label, to, icon: Icon, count }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative text-xs font-medium ${
              isActive
                ? 'text-[#885CF6]'
                : 'text-[#A1A1AA] hover:text-[#F5F3FF]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div className="relative">
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
                {Boolean(count && count > 0) && (
                  <span className="absolute -top-1.5 -right-2 px-1.5 py-0.2 bg-[#885CF6] text-white text-[10px] font-bold rounded-full min-w-4 text-center">
                    {count}
                  </span>
                )}
              </div>
              <span className="mt-1 text-[11px] leading-none">{label}</span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-[#885CF6] mt-0.5" />
              )}
            </>
          )}
        </NavLink>
      ))}

      {/* Menu / Drawer button */}
      <button
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[#A1A1AA] hover:text-[#F5F3FF] transition-all text-xs font-medium"
        aria-label="Open navigation menu"
      >
        <Menu size={20} strokeWidth={1.8} />
        <span className="mt-1 text-[11px] leading-none">Menu</span>
      </button>
    </nav>
  )
}
