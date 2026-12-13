import { BrowserRouter } from 'react-router-dom'
import { ErrorBoundary } from '../shared/components/ErrorBoundary'
import { AuthProvider } from './providers/AuthProvider'
import { DataProvider } from './providers/DataProvider'
import { QueryProvider } from './providers/QueryProvider'
import { ThemeProvider } from './providers/ThemeProvider'
import { AppRoutes } from './routes'

export default function App() {
  return (
    <QueryProvider>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <BrowserRouter>
              <ErrorBoundary>
                <AppRoutes />
              </ErrorBoundary>
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryProvider>
  )
}
