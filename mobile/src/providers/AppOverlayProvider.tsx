import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export interface QuickAddContextState {
  companyId?: string
  applicationId?: string
}

interface AppOverlayContextValue {
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  quickAddOpen: boolean
  quickAddContext: QuickAddContextState
  openQuickAdd: (context?: QuickAddContextState) => void
  closeQuickAdd: () => void
  searchOpen: boolean
  openSearch: () => void
  closeSearch: () => void
}

const AppOverlayContext = createContext<AppOverlayContextValue | null>(null)

export function AppOverlayProvider({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddContext, setQuickAddContext] = useState<QuickAddContextState>({})
  const [searchOpen, setSearchOpen] = useState(false)

  const value = useMemo<AppOverlayContextValue>(() => ({
    drawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    quickAddOpen,
    quickAddContext,
    openQuickAdd: (ctx = {}) => {
      setQuickAddContext(ctx)
      setQuickAddOpen(true)
    },
    closeQuickAdd: () => {
      setQuickAddOpen(false)
      setQuickAddContext({})
    },
    searchOpen,
    openSearch: () => setSearchOpen(true),
    closeSearch: () => setSearchOpen(false),
  }), [drawerOpen, quickAddOpen, quickAddContext, searchOpen])

  return <AppOverlayContext.Provider value={value}>{children}</AppOverlayContext.Provider>
}

export function useAppOverlay() {
  const ctx = useContext(AppOverlayContext)
  if (!ctx) throw new Error('useAppOverlay must be used inside AppOverlayProvider')
  return ctx
}
