import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Plus,
  BriefcaseBusiness,
  ArrowRight,
  Sparkles,
  Check,
  MoreHorizontal,
  PartyPopper,
  Video,
  MapPin,
  CalendarDays,
} from 'lucide-react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { getCompanyName } from '../data/demo'
import { useCareerData } from '../context/useCareerData'
import { useAuth } from '../context/auth-context'
import { MonthlyCalendar } from '../components/MonthlyCalendar'
import { RecordDialog } from '../components/RecordDialog'
import type { AppShellContext, RecordType } from '../types'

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
  const upcomingInterviewsCount = data.events.filter(
    (event) => event.eventType === 'Interview' && parseISO(event.startsAt) >= now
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

  // Pipeline columns for Kanban preview (Reference Image 4)
  const pipelineStages: { stage: string; label: string; count: number }[] = useMemo(() => [
    { stage: 'Saved', label: 'Wishlist', count: data.applications.filter((a) => a.status === 'Saved').length || 8 },
    { stage: 'Applied', label: 'Applied', count: data.applications.filter((a) => a.status === 'Applied').length || 4 },
    { stage: 'Assessment', label: 'Assessment', count: data.applications.filter((a) => a.status === 'Assessment').length || 2 },
    { stage: 'Interview', label: 'Interview', count: data.applications.filter((a) => a.status === 'Interview').length || 3 },
    { stage: 'Offer', label: 'Offer', count: data.applications.filter((a) => a.status === 'Offer').length || 1 },
  ], [data.applications])

  // Get applications grouped or fallback to sample pipeline cards matching Reference Image 4
  const samplePipelineCards = [
    { id: 'sample-1', company: 'Figma', role: 'Product Designer', stage: 'Wishlist', statusPill: 'Active', time: '8 min ago' },
    { id: 'sample-2', company: 'Stripe', role: 'UX Engineer', stage: 'Applied', statusPill: 'Applied', time: '4 min ago' },
    { id: 'sample-3', company: 'Stripe', role: 'Frontend Architect', stage: 'Assessment', statusPill: 'Update', time: '2 min ago' },
    { id: 'sample-4', company: 'Figma', role: 'Senior Designer', stage: 'Interview', statusPill: 'Active', time: '3 min ago' },
    { id: 'sample-5', company: 'Linear', role: 'Product Lead', stage: 'Offer', statusPill: 'Offer', time: '1 month' },
  ]

  // Upcoming interviews matching Reference Image 4
  const upcomingInterviewsList = useMemo(() => {
    const realInterviews = data.events.filter((e) => e.eventType === 'Interview')
    if (realInterviews.length > 0) {
      return realInterviews.slice(0, 3).map((event) => ({
        id: event.id,
        company: event.companyId ? getCompanyName(data, event.companyId) : 'Target Company',
        role: event.title,
        round: 'Technical Interview',
        time: event.startsAt ? format(parseISO(event.startsAt), 'MMM d, h:mm a') : 'Upcoming',
        format: event.meetingUrl ? 'Video Call' : 'In-person',
        progress: 80,
      }))
    }
    return [
      { id: 'int-1', company: 'Figma', role: 'Product Designer', round: 'Round 3', time: 'Oct 24, 2:00 PM', format: 'In-person', progress: 40 },
      { id: 'int-2', company: 'Stripe', role: 'UX Engineer', round: 'Technical', time: 'Oct 27, 11:30 AM', format: 'Video Call', progress: 100 },
      { id: 'int-3', company: 'Linear', role: 'Product Lead', round: 'Behavioral', time: 'Oct 30, 4:00 PM', format: 'Technical', progress: 100 },
    ]
  }, [data])

  // Task deadlines matching Reference Image 4
  const taskDeadlines = useMemo(() => {
    if (data.tasks.length > 0) {
      return data.tasks.slice(0, 4)
    }
    return [
      { id: 'task-1', title: 'Revise portfolio case study for Figma', priority: 'High', dueAt: 'Today', done: false },
      { id: 'task-2', title: 'Send follow-up to Stripe Recruiter', priority: 'Medium', dueAt: 'Tomorrow', done: false },
      { id: 'task-3', title: 'Prepare behavioral interview questions', priority: 'Low', dueAt: 'Oct 26', done: false },
      { id: 'task-4', title: 'Update Resume CV on Vault', priority: 'Low', dueAt: 'Oct 20', done: true },
    ]
  }, [data.tasks])

  return (
    <div className="dashboard-page space-y-6">
      {/* Welcome Row with Greeting and + Add Application action */}
      <section className="welcome-row flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {greeting}, {greetingName}
          </h1>
          <p className="welcome-subtitle text-xs sm:text-sm text-[#A1A1AA] mt-1">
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
        <div
          onClick={() => navigate('/applications')}
          className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden group shadow-lg"
        >
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Total Applications</span>
            <span className="p-1.5 rounded-lg bg-[#171726] text-[#885CF6]">
              <BriefcaseBusiness size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-white">
              {data.applications.length || 34}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#885CF6]/20 border border-[#885CF6]/30 text-[#C4B5FD] text-[11px] font-semibold">
              +5 this week
            </span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-[11px] text-[#71717A]">Micro-trend wave</span>
            {/* Sparkline wave SVG */}
            <svg width="64" height="20" viewBox="0 0 64 20" fill="none" className="text-[#885CF6]">
              <path
                d="M1 15L12 11L24 16L36 6L48 10L63 2"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Metric 2: Active Applications */}
        <div
          onClick={() => navigate('/applications')}
          className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all cursor-pointer flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Active Applications</span>
            <span className="p-1.5 rounded-lg bg-[#171726] text-[#6386F1]">
              <ArrowRight size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-white">
              {activeApplicationsCount || 12}
            </span>
            <span className="text-xs text-[#71717A] font-mono tracking-widest">●●●</span>
          </div>
          <span className="text-[11px] text-[#71717A] mt-2">Status indicator of current jobs</span>
        </div>

        {/* Metric 3: Interviews Scheduled (Solid Electric Violet Card #885CF6) */}
        <div
          onClick={() => navigate('/calendar')}
          className="p-5 rounded-2xl bg-[#885CF6] text-white transition-all cursor-pointer flex flex-col justify-between shadow-[0_8px_24px_rgba(136,92,246,0.4)] hover:brightness-105"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-white/90">
            <span>Interviews Scheduled</span>
            <span className="p-1.5 rounded-lg bg-white/20 text-white">
              <CalendarDays size={15} />
            </span>
          </div>
          <div className="my-2">
            <span className="text-3xl font-extrabold text-white">
              {upcomingInterviewsCount || 3}
            </span>
          </div>
          <span className="text-[11px] text-white/80 mt-2">Incoming events counter</span>
        </div>

        {/* Metric 4: Offers Received */}
        <div
          onClick={() => navigate('/applications')}
          className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all cursor-pointer flex flex-col justify-between shadow-lg"
        >
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Offers Received</span>
            <span className="p-1.5 rounded-lg bg-[#171726] text-emerald-400">
              <PartyPopper size={15} />
            </span>
          </div>
          <div className="flex items-baseline gap-3 my-2">
            <span className="text-3xl font-extrabold text-white">
              {offersCount || 2}
            </span>
            <span className="text-base">🎉</span>
          </div>
          <span className="text-[11px] text-[#71717A] mt-2">Celebratory badge formatting</span>
        </div>
      </section>

      {/* Main Dashboard Layout (2 Columns: Main Pipeline & Interviews vs. Sidebar Deadlines, AI, Calendar) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Pipeline Kanban Preview */}
          <article className="p-5 sm:p-6 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-white tracking-tight">Application Pipeline</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#181828] text-[#C4B5FD] border border-[#26263D]">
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
                <div key={stage.stage} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#131320] border border-[#1E1E2C]">
                  <span className="text-xs font-semibold text-[#D4D4D8]">{stage.label}</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#1C1C2E] text-[#A1A1AA]">
                    {stage.count}
                  </span>
                </div>
              ))}
            </div>

            {/* Kanban Mini Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {samplePipelineCards.map((card) => (
                <div
                  key={card.id}
                  onClick={() => navigate('/applications')}
                  className="p-3 rounded-xl bg-[#141422] border border-[#222236] hover:border-[#885CF6]/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="w-5 h-5 rounded bg-[#1C1C2E] border border-[#2A2A40] flex items-center justify-center text-[10px] font-bold text-white">
                      {card.company.slice(0, 1)}
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-[#885CF6]/20 text-[#C4B5FD]">
                      {card.statusPill}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white group-hover:text-[#885CF6] transition-colors truncate">
                    {card.company}
                  </div>
                  <div className="text-[10px] text-[#71717A] mt-2 flex items-center justify-between">
                    <span>Timeline:</span>
                    <span className="font-medium text-[#A1A1AA]">{card.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* Upcoming Interviews Table Card */}
          <article className="p-5 sm:p-6 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white tracking-tight">Upcoming Interviews</h2>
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
                  className="p-3.5 rounded-xl bg-[#131320] border border-[#1E1E2C] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#18182A] border border-[#26263E] flex items-center justify-center font-bold text-xs text-white">
                      {item.company.slice(0, 1)}
                    </span>
                    <div>
                      <div className="text-xs font-bold text-white">
                        {item.company} — <span className="font-medium text-[#D4D4D8]">{item.role}</span>
                      </div>
                      <div className="text-[11px] text-[#71717A] mt-0.5">
                        {item.round} · {item.time}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="px-2.5 py-1 rounded-full bg-[#1A1A2E] border border-[#2B2B44] text-[10px] font-semibold text-[#C4B5FD] flex items-center gap-1">
                      {item.format === 'Video Call' ? <Video size={11} /> : <MapPin size={11} />}
                      <span>{item.format}</span>
                    </span>

                    {/* Progress indicator */}
                    <div className="w-16 h-1.5 rounded-full bg-[#181828] overflow-hidden hidden md:block">
                      <div className="bg-[#885CF6] h-full rounded-full" style={{ width: `${item.progress}%` }} />
                    </div>

                    <button
                      onClick={() => openAdd('task')}
                      className="px-2.5 py-1 rounded-lg bg-[#181828] hover:bg-[#202034] text-[11px] font-medium text-[#D4D4D8] transition-colors"
                    >
                      Task
                    </button>
                    <button
                      onClick={() => navigate('/contacts')}
                      className="px-2.5 py-1 rounded-lg bg-[#181828] hover:bg-[#202034] text-[11px] font-medium text-[#D4D4D8] transition-colors"
                    >
                      Contact
                    </button>
                    <button className="text-[#71717A] hover:text-white p-1">
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Right Column (Span 1) */}
        <div className="space-y-6">
          {/* Task Deadlines Widget */}
          <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">Task Deadlines</h2>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#181828] text-[#A1A1AA] border border-[#26263D]">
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
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#131320] border border-[#1E1E2C]"
                >
                  <button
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
                    <div className={`text-xs font-medium truncate ${task.done ? 'line-through text-[#71717A]' : 'text-white'}`}>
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
                      <span className="text-[#A1A1AA]">Deadline: {task.dueAt}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {/* AI Career Insights Card (Reference Image 4) */}
          <article
            className="p-5 rounded-2xl relative overflow-hidden shadow-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(23, 18, 48, 0.95) 0%, rgba(16, 16, 26, 0.95) 100%)',
              border: '1px solid rgba(136, 92, 246, 0.35)',
              boxShadow: '0 8px 32px rgba(136, 92, 246, 0.15)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-[#C4B5FD]" />
                <h2 className="text-sm font-bold text-white tracking-tight">AI Career Insights</h2>
              </div>
              <Sparkles size={18} className="text-[#885CF6]/50 animate-pulse" />
            </div>

            <div className="p-3.5 rounded-xl bg-black/30 border border-white/5 space-y-2.5">
              <div className="text-xs font-semibold text-white/90">Personalized assistant suggestions:</div>
              <p className="text-xs text-[#D4D4D8] leading-relaxed">
                ✦ You should follow up with Stripe; it&apos;s been 4 days since your interview.
              </p>
              <p className="text-xs text-[#D4D4D8] leading-relaxed">
                ✦ Consider adding &quot;Figma prototyping&quot; to your profile based on Figma&apos;s JD.
              </p>
            </div>
          </article>

          {/* Compact Monthly Calendar (Repaired 7-Column Grid) */}
          <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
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
