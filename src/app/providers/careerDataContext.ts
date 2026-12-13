import { createContext } from 'react'
import type { CareerData, RecordType } from '../../shared/types'

export interface CareerDataContextValue {
  data: CareerData
  dataLoading: boolean
  dataError: string
  dataRetryLabel: 'Try again' | 'Retry request' | 'Refresh workspace'
  retryDataLoad: () => void
  addRecord: (type: RecordType, values: Record<string, string>) => void
  updateRecord: (type: RecordType, id: string, values: Record<string, string>) => void
  deleteRecord: (type: RecordType, id: string) => void
  toggleTask: (id: string) => void
}

export const CareerDataContext = createContext<CareerDataContextValue | null>(null)
