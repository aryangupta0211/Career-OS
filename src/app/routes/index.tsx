import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../layouts/AppShell'
import { RequireAuth } from '../guards/RequireAuth'
import { AuthPage } from '../../features/authentication'
import { DesignSystemShowcase } from '../../features/design-system'
import { ROUTE_PATHS } from './routeConfig'

const Dashboard = lazy(() => import('../../features/dashboard').then((module) => ({ default: module.Dashboard })))
const LandingPage = lazy(() => import('../../features/landing').then((module) => ({ default: module.LandingPage })))
const ApplicationsPage = lazy(() => import('../../features/applications').then((module) => ({ default: module.ApplicationsPage })))
const CompaniesPage = lazy(() => import('../../features/companies').then((module) => ({ default: module.CompaniesPage })))
const ContactsPage = lazy(() => import('../../features/contacts').then((module) => ({ default: module.ContactsPage })))
const TasksPage = lazy(() => import('../../features/tasks').then((module) => ({ default: module.TasksPage })))
const PlannerPage = lazy(() => import('../../features/planner').then((module) => ({ default: module.PlannerPage })))
const CalendarPage = lazy(() => import('../../features/calendar').then((module) => ({ default: module.CalendarPage })))
const SettingsPage = lazy(() => import('../../features/settings').then((module) => ({ default: module.SettingsPage })))
const ProfilePage = lazy(() => import('../../features/profile').then((module) => ({ default: module.ProfilePage })))
const VaultPage = lazy(() => import('../../features/vault').then((module) => ({ default: module.VaultPage })))

function NotFoundPage() {
  return (
    <section className="directory-empty not-found">
      <span>404</span>
      <h1>Page not found</h1>
      <p>This page doesn’t exist in your CareerOS workspace.</p>
      <a className="button button-secondary" href={ROUTE_PATHS.landing}>Back to overview</a>
    </section>
  )
}

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="route-loading">Opening your workspace…</div>}>
      <Routes>
        <Route path={ROUTE_PATHS.landing} element={<LandingPage />} />
        <Route path={ROUTE_PATHS.auth} element={<Navigate to={ROUTE_PATHS.authLogin} replace />} />
        <Route path={ROUTE_PATHS.authLogin} element={<AuthPage page="login" />} />
        <Route path={ROUTE_PATHS.authSignup} element={<AuthPage page="signup" />} />
        <Route path={ROUTE_PATHS.authForgotPassword} element={<AuthPage page="forgot-password" />} />
        <Route path={ROUTE_PATHS.authRecovery} element={<AuthPage page="recovery" />} />
        <Route path={ROUTE_PATHS.authConfirm} element={<AuthPage page="confirm" />} />
        <Route path={ROUTE_PATHS.designSystem} element={<DesignSystemShowcase />} />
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
  )
}
