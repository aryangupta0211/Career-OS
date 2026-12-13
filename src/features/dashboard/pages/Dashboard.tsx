import { useMemo, useState } from 'react'
import { format, isValid, parseISO } from 'date-fns'
import {
  Plus,
  BriefcaseBusiness,
  ArrowRight,
  Check,
  PartyPopper,
  Video,
  MapPin,
  CalendarDays,
} from 'lucide-react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { getCompanyName } from '../../../shared/data/demo'
import { useCareerData } from '../../../app/providers/useCareerData'
import { useAuth } from '../../../app/providers/auth-context'
import { MonthlyCalendar } from '../../calendar/components/MonthlyCalendar'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import type { AppShellContext, RecordType } from '../../../shared/types'

const activeStatuses = ['Saved', 'Applied', 'Assessment', 'Interview']

export function Dashboard() {
  const { data, toggleTask, deleteRecord } = useCareerData()
  const auth = useAuth()
  const { openAdd } = useOutletContext<AppShellContext>()
  const navigate = useNavigate()
  const [now] = useState(() => new Date())
  const [editRecord, setEditRecord] = useState<{ type: RecordType; id: string } | null>(null)

  const activeApplicationsCount = data.applications.filter((app) =>
    activeStatuses.includes(app.status)
  ).length
  const offersCount = data.applications.filter((app) => app.status === 'Offer').length

  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const metadataName = auth.session?.user.user_metadata?.full_name
  const greetingName = typeof metadataName === 'string' && metadataName.trim()
    ? metadataName.trim()
    : auth.user?.name.trim() || auth.user?.email.split('@')[0] || 'Aryan'

  const openCalendarItem = (type: RecordType, id: string) => setEditRecord({ type, id })
  const deleteEvent = (id: string) => {
    if (window.confirm('Delete this event? This action cannot be undone.')) deleteRecord('event', id)
  }

  const pipelineStages: { stage: string; label: string; count: number }[] = useMemo(() => [
    { stage: 'Saved', label: 'Wishlist', count: data.applications.filter((app) => app.status === 'Saved').length },
    { stage: 'Applied', label: 'Applied', count: data.applications.filter((app) => app.status === 'Applied').length },
    { stage: 'Assessment', label: 'Assessment', count: data.applications.filter((app) => app.status === 'Assessment').length },
    { stage: 'Interview', label: 'Interview', count: data.applications.filter((app) => app.status === 'Interview').length },
    { stage: 'Offer', label: 'Offer', count: data.applications.filter((app) => app.status === 'Offer').length },
  ], [data.applications])

  const upcomingInterviews = useMemo(() => data.events
    .map((event) => ({ event, date: parseISO(event.startsAt) }))
    .filter(({ event, date }) => event.eventType === 'Interview' && isValid(date) && date >= now)
    .sort((first, second) => first.date.getTime() - second.date.getTime()), [data.events, now])
  const upcomingInterviewsList = useMemo(() => upcomingInterviews.slice(0, 3).map(({ event, date }) => {
    const application = data.applications.find((item) => item.id === event.applicationId)
    return {
      id: event.id,
      company: event.companyId ? getCompanyName(data, event.companyId) : 'Independent',
      role: application?.jobTitle ?? event.title,
      title: event.title,
      time: format(date, 'MMM d, h:mm a'),
      location: event.meetingUrl ? 'Video Call' : event.location || 'Location not set',
    }
  }), [data, upcomingInterviews])

  const taskDeadlines = useMemo(() => data.tasks
    .filter((task) => !task.done && Boolean(task.dueAt))
    .sort((first, second) => first.dueAt.localeCompare(second.dueAt))
    .slice(0, 4), [data.tasks])

  return (
    <div className="dashboard-page space-y-6">
      {/* Welcome Row with Greeting and + Add Application action */}
      <section className="welcome-row flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)] tracking-tight">
            {greeting}, {greetingName}
          </h1>
          <p className="welcome-subtitle text-xs sm:text-sm text-[var(--muted)] mt-1">
            {greeting}, {greetingName}. Here&apos;s what&apos;s happening with your career today.
          </p>
        </div>
        <button
          className="button button-primary self-start sm:self-auto flex items-center gap-2 px-4 py-2.5 bg-[#885CF6] hover:bg-[#7C3AED] active:scale-[0.98] text-white text-xs font-semibold rounded-xl shadow-[0_4px_16px_rgba(136,92,246,0.35)] transition-all"
          onClick={() => openAdd('application')}
        >
          <Plus size={16} />
          <span>Add Application</span>
        </button>
      </section>

      {/* Top 4 KPI Metric Cards (Reference Image 4) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Career overview metrics">
        {/* Metric 1: Total Applications */}
        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="w-full p-5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] hover:border-[var(--muted)] transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden group shadow-lg text-left"
        >
          <div className="flex items-center justify-between text-xs text-[var(--muted)] font-medium">
            <span>Total Applications</span>
            <span className="p-1.5 rounded-lg bg-[var(--surface-muted)] text-[#885CF6]">
              <BriefcaseBusiness size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-[var(--ink)]">
              {data.applications.length}
            </span>
            <span className="text-[11px] text-[var(--muted)]">tracked</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[11px] text-[var(--subtle)]">All tracked applications</span>
          </div>
        </button>

        {/* Metric 2: Active Applications */}
        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="w-full p-5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] hover:border-[var(--muted)] transition-all cursor-pointer flex flex-col justify-between shadow-lg text-left"
        >
          <div className="flex items-center justify-between text-xs text-[var(--muted)] font-medium">
            <span>Active Applications</span>
            <span className="p-1.5 rounded-lg bg-[var(--surface-muted)] text-[#6386F1]">
              <ArrowRight size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-[var(--ink)]">
              {activeApplicationsCount}
            </span>
            <span className="text-xs text-[var(--subtle)]">in progress</span>
          </div>
          <span className="text-[11px] text-[var(--subtle)] mt-2">Saved through interview stages</span>
        </button>

        {/* Metric 3: Interviews Scheduled (Solid Electric Violet Card #885CF6) */}
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="w-full p-5 rounded-2xl bg-[#885CF6] text-white transition-all cursor-pointer flex flex-col justify-between shadow-[0_8px_24px_rgba(136,92,246,0.4)] hover:brightness-105 text-left"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-white/90">
            <span>Interviews Scheduled</span>
            <span className="p-1.5 rounded-lg bg-white/20 text-white">
              <CalendarDays size={15} />
            </span>
          </div>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-white">
              {upcomingInterviews.length}
            </span>
          </div>
          <span className="text-[11px] text-white/80 mt-2">Upcoming interviews</span>
        </button>

        {/* Metric 4: Offers Received */}
        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="w-full p-5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] hover:border-[var(--muted)] transition-all cursor-pointer flex flex-col justify-between shadow-lg text-left"
        >
          <div className="flex items-center justify-between text-xs text-[var(--muted)] font-medium">
            <span>Offers Received</span>
            <span className="p-1.5 rounded-lg bg-[var(--surface-muted)] text-emerald-400">
              <PartyPopper size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-[var(--ink)]">
              {offersCount}
            </span>
          </div>
          <span className="text-[11px] text-[var(--subtle)] mt-2">Applications at offer stage</span>
        </button>
      </section>

      {/* Main Dashboard Layout (2 Columns: Main Pipeline & Interviews vs. Sidebar Deadlines, AI, Calendar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Pipeline Kanban Preview */}
          <article className="p-5 sm:p-6 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-[var(--ink)] tracking-tight">Application Pipeline</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--surface-raised)] text-[#C4B5FD] border border-[var(--line)]">
                  #F5F3FF
                </span>
              </div>
              <button
                onClick={() => navigate('/applications')}
                className="text-xs font-semibold text-[#885CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {/* Kanban Columns Header */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
              {pipelineStages.map((stage) => (
                <div key={stage.stage} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#131320] border border-[var(--line)]">
                  <span className="text-xs font-semibold text-[var(--ink)]">{stage.label}</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#1C1C2E] text-[var(--muted)]">
                    {stage.count}
                  </span>
                </div>
              ))}
            </div>

            {/* Recent applications */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {data.applications.slice(0, 5).map((application) => {
                const company = getCompanyName(data, application.companyId)
                return (
                  <button
                    type="button"
                    key={application.id}
                    onClick={() => navigate('/applications')}
                    aria-label={`View ${application.jobTitle} at ${company}`}
                    className="w-full min-w-0 p-3 rounded-xl bg-[#141422] border border-[#222236] hover:border-[#885CF6]/50 transition-all cursor-pointer group text-left"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="w-5 h-5 rounded bg-[#1C1C2E] border border-[#2A2A40] flex items-center justify-center text-[10px] font-bold text-[var(--ink)]">
                        {company.slice(0, 1)}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-[#885CF6]/20 text-[#C4B5FD]">
                        {application.status === 'Saved' ? 'Wishlist' : application.status}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[var(--ink)] group-hover:text-[#885CF6] transition-colors truncate">
                      {application.jobTitle}
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-2 truncate">{company}</div>
                  </button>
                )
              })}
              {!data.applications.length && (
                <p className="col-span-full py-6 text-center text-xs text-[var(--subtle)]">No applications in your pipeline yet.</p>
              )}
            </div>
          </article>

          {/* Upcoming Interviews Table Card */}
          <article className="p-5 sm:p-6 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[var(--ink)] tracking-tight">Upcoming Interviews</h2>
              <button
                onClick={() => navigate('/calendar')}
                className="text-xs font-semibold text-[#885CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1"
              >
                <span>Full Schedule</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="space-y-3">
              {upcomingInterviewsList.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-[#131320] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#18182A] border border-[#26263E] flex items-center justify-center font-bold text-xs text-[var(--ink)]">
                      {item.company.slice(0, 1)}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-[var(--ink)]">
                        {item.company} — <span className="font-medium text-[var(--ink)]">{item.role}</span>
                      </div>
                      <div className="text-[11px] text-[var(--subtle)] mt-0.5">
                        {item.title} · {item.time}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="px-2.5 py-1 rounded-full bg-[#1A1A2E] border border-[#2B2B44] text-[10px] font-semibold text-[#C4B5FD] flex items-center gap-1">
                      {item.location === 'Video Call' ? <Video size={11} /> : <MapPin size={11} />}
                      <span>{item.location}</span>
                    </span>
                  </div>
                </div>
              ))}
              {!upcomingInterviewsList.length && (
                <p className="py-6 text-center text-xs text-[var(--subtle)]">No upcoming interviews are scheduled.</p>
              )}
            </div>
          </article>
        </div>

        {/* Right Column (Span 1) */}
        <div className="space-y-6">
          {/* Task Deadlines Widget */}
          <article className="p-5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[var(--ink)] tracking-tight">Task Deadlines</h2>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[var(--surface-raised)] text-[var(--muted)] border border-[var(--line)]">
                  #F5F3FF
                </span>
              </div>
              <button
                onClick={() => openAdd('task')}
                className="text-xs font-semibold text-[#885CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1"
              >
                <Plus size={13} />
                <span>Add Task</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {taskDeadlines.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#131320] border border-[var(--line)]"
                >
                  <button
                    type="button"
                    aria-label="Mark task complete"
                    onClick={() => toggleTask(task.id)}
                    className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center transition-colors border ${
                      task.done
                        ? 'bg-[#885CF6] border-[#885CF6] text-white'
                        : 'border-[#2E2E44] hover:border-[#885CF6] text-transparent'
                    }`}
                  >
                    <Check size={11} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-xs font-medium truncate ${task.done ? 'line-through text-[var(--subtle)]' : 'text-[var(--ink)]'}`}>
                      {task.title}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[10px]">
                      <span className="flex items-center gap-1 font-semibold">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          task.priority === 'High' ? 'bg-red-400' : task.priority === 'Medium' ? 'bg-amber-400' : 'bg-blue-400'
                        }`} />
                        <span className={task.priority === 'High' ? 'text-red-400' : task.priority === 'Medium' ? 'text-amber-400' : 'text-blue-400'}>
                          {task.priority} priority
                        </span>
                      </span>
                      <span className="text-[#52525B]">·</span>
                      <span className="text-[var(--muted)]">Deadline: {task.dueAt}</span>
                    </div>
                  </div>
                </div>
              ))}
              {!taskDeadlines.length && (
                <p className="py-6 text-center text-xs text-[var(--subtle)]">No open tasks with due dates.</p>
              )}
            </div>
          </article>

          {/* Compact Monthly Calendar (Repaired 7-Column Grid) */}
          <article className="p-5 rounded-2xl bg-[var(--page-secondary)] border border-[var(--line)] shadow-lg">
            <MonthlyCalendar
              data={data}
              compact
              onAdd={openAdd}
              onOpen={openCalendarItem}
              onDeleteEvent={deleteEvent}
            />
          </article>
        </div>
      </div>

      {/* Record Dialog */}
      {editRecord && (
        <RecordDialog
          type={editRecord.type}
          recordId={editRecord.id}
          onClose={() => setEditRecord(null)}
        />
      )}
    </div>
  )
}
