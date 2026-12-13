import { type ReactNode } from 'react'
import { getDataMode } from '../../shared/api/supabase'
import { ApiCareerDataProvider } from './ApiCareerData'
import { DemoCareerDataProvider } from './CareerData'

export function DataProvider({ children }: { children: ReactNode }) {
  return getDataMode() === 'api'
    ? <ApiCareerDataProvider>{children}</ApiCareerDataProvider>
    : <DemoCareerDataProvider>{children}</DemoCareerDataProvider>
}
