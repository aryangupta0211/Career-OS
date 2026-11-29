import { Suspense, lazy, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { RequireAuth } from './components/RequireAuth'
import { ErrorBoundary } from './components/ErrorBoundary'
import { DemoCareerDataProvider } from './context/CareerData'
import { AuthProvider } from './context/AuthContext'
import { ApiCareerDataProvider } from './context/ApiCareerData'
import { ThemeProvider } from './context/ThemeProvider'
import { AuthPage } from './pages/AuthPage'
import { DesignSystemShowcase } from './pages/DesignSystemShowcase'
import { getDataMode } from './lib/supabase'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const LandingPage = lazy(() => import('./pages/LandingPage').then((module) => ({ default: module.LandingPage })))
const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage').then((module) => ({ default: module.ApplicationsPage })))
const CompaniesPage = lazy(() => import('./pages/NetworkingPages').then((module) => ({ default: module.CompaniesPage })))
const ContactsPage = lazy(() => import('./pages/NetworkingPages').then((module) => ({ default: module.ContactsPage })))
const TasksPage = lazy(() => import('./pages/DirectoryPages').then((module) => ({ default: module.TasksPage })))
const PlannerPage = lazy(() => import('./pages/PlannerPage').then((module) => ({ default: module.PlannerPage })))
const CalendarPage = lazy(() => import('./pages/DirectoryPages').then((module) => ({ default: module.CalendarPage })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((module) => ({ default: module.ProfilePage })))
const VaultPage = lazy(() => import('./pages/VaultPage').then((module) => ({ default: module.VaultPage })))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

function CareerDataProvider({ children }: { children: ReactNode }) {
  return getDataMode() === 'api'
    ? <ApiCareerDataProvider>{children}</ApiCareerDataProvider>
    : <DemoCareerDataProvider>{children}</DemoCareerDataProvider>
}

function NotFoundPage() {
  return <section className="directory-empty not-found"><span>404</span><h1>Page not found</h1><p>This page doesn’t exist in your CareerOS workspace.</p><a className="button button-secondary" href="/">Back to overview</a></section>
}

export default function App() {
  return <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <CareerDataProvider>
          <BrowserRouter>
            <ErrorBoundary>
              <Suspense fallback={<div className="route-loading">Opening your workspace…</div>}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auth" element={<Navigate to="/auth/login" replace />} />
                  <Route path="/auth/login" element={<AuthPage page="login" />} />
                  <Route path="/auth/signup" element={<AuthPage page="signup" />} />
                  <Route path="/auth/forgot-password" element={<AuthPage page="forgot-password" />} />
                  <Route path="/auth/recovery" element={<AuthPage page="recovery" />} />
                  <Route path="/auth/confirm" element={<AuthPage page="confirm" />} />
                  <Route path="/design-system" element={<DesignSystemShowcase />} />
                  <Route element={<RequireAuth><AppShell /></RequireAuth>}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="applications" element={<ApplicationsPage />} />
                    <Route path="companies" element={<CompaniesPage />} />
                    <Route path="contacts" element={<ContactsPage />} />
                    <Route path="tasks" element={<TasksPage />} />
                    <Route path="calendar" element={<CalendarPage />} />
                    <Route path="planner" element={<PlannerPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="vault" element={<VaultPage />} />
                    <Route path="vault/:tab" element={<VaultPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </BrowserRouter>
        </CareerDataProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
}
