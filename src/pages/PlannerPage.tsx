import { useState } from 'react'
import { format, isFuture, parseISO } from 'date-fns'
import {
  Compass,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { useCareerData } from '../context/useCareerData'
import type { AppShellContext } from '../types'
import { RecordDialog } from '../components/RecordDialog'

interface Milestone {
  id: string
  quarter: string
  title: string
  description: string
  skills: string[]
}

const defaultMilestones: Milestone[] = [
  {
    id: 'm-1',
    quarter: 'Phase 1: Foundation',
    title: 'Portfolio & Resume Optimization',
    description: 'Update case studies with metrics, align resume keywords to Tier-1 job descriptions in Career Vault.',
    skills: ['ATS Optimization', 'Case Study Storytelling', 'Metrics Impact'],
  },
  {
    id: 'm-2',
    quarter: 'Phase 2: Outreach',
    title: 'Target Company Pipeline & Networking',
    description: 'Connect with 20+ engineering leads and recruiters across Figma, Stripe, Linear, and Vercel.',
    skills: ['Recruiter Outreach', 'Informational Interviews', 'LinkedIn InMail'],
  },
  {
    id: 'm-3',
    quarter: 'Phase 3: Execution',
    title: 'Technical & System Design Interview Prep',
    description: 'Complete 10 system design mocks and master behavioral leadership STAR scenarios.',
    skills: ['System Design', 'Behavioral Leadership', 'Live Coding'],
  },
  {
    id: 'm-4',
    quarter: 'Phase 4: Closing',
    title: 'Offer Evaluation & Total Compensation Negotiation',
    description: 'Review equity grants, sign-on bonuses, and negotiate competing offers using market benchmarks.',
    skills: ['Offer Negotiation', 'Equity & Stock Options', 'Benefits Review'],
  },
]

export function PlannerPage() {
  const { data, toggleTask } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)

  const activeTasks = data.tasks.filter((t) => !t.done)
  const completedTasks = data.tasks.filter((t) => t.done)
  const activeApplications = data.applications.filter((application) => !['Offer', 'Rejected'].includes(application.status))
  const offers = data.applications.filter((application) => application.status === 'Offer')
  const progressFor = (id: string) => {
    if (id === 'm-1') return Math.min(100, completedTasks.length * 20)
    if (id === 'm-2') return Math.min(100, activeApplications.length * 10)
    if (id === 'm-3') return Math.min(100, completedTasks.length * 15)
    return Math.min(100, offers.length * 25)
  }
  const averageProgress = Math.round(defaultMilestones.reduce((total, milestone) => total + progressFor(milestone.id), 0) / defaultMilestones.length)
  const nextInterview = data.events.filter((event) => event.eventType.toLowerCase() === 'interview' && isFuture(parseISO(event.startsAt))).sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0]

  return (
    <section className="directory-page space-y-6">
      {/* Page Header */}
      <div className="page-title-row">
        <div>
          <p className="eyebrow">CAREER STRATEGY & ROADMAP</p>
          <h1>Career Planner</h1>
          <p className="page-description">
            Map your trajectory, quarterly milestones, interview readiness, and high-impact career moves.
          </p>
        </div>
        <button className="button button-primary" onClick={() => openAdd('task')}>
          <Plus size={16} /> Add Milestone
        </button>
      </div>

      {/* Strategy Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Primary Objective</span>
            <Compass size={15} className="text-[#885CF6]" />
          </div>
          <div className="text-xl font-bold text-white mt-2">Senior / Lead Role</div>
          <div className="text-[11px] text-[#71717A] mt-1">Target Horizon: Q4 2026</div>
        </div>

        <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Live milestone progress</span>
            <TrendingUp size={15} className="text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white mt-2">{averageProgress}% Complete</div>
          <div className="w-full bg-[#1A1A2A] h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-gradient-to-r from-[#885CF6] to-[#10B981] h-full rounded-full" style={{ width: `${averageProgress}%` }} />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Active Pipeline</span>
            <span className="text-xs font-mono text-[#885CF6]">Live</span>
          </div>
          <div className="text-xl font-bold text-white mt-2">{activeApplications.length} Active Applications</div>
          <div className="text-[11px] text-[#71717A] mt-1">{data.companies.length} target companies tracked</div>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1C1635] to-[#10101C] border border-[#352554] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#C4B5FD] font-semibold">
            <span>AI Strategy Advisor</span>
            <Sparkles size={14} className="text-[#885CF6]" />
          </div>
          <div className="text-xs text-[#D4D4D8] mt-2 leading-relaxed">
            Prioritize technical screening practice for Stripe and Figma this week.
          </div>
        </div>
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Roadmap Milestones */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white tracking-tight">Execution Milestones</h2>
            <span className="text-xs text-[#71717A]">4 Strategic Phases</span>
          </div>

          <div className="space-y-4">
            {defaultMilestones.map((m) => {
              const progress = progressFor(m.id)
              const status = progress >= 100 ? 'completed' : progress > 0 ? 'in_progress' : 'upcoming'
              return (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] hover:border-[#2C2C40] transition-all shadow-md group"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center ${status === 'completed' ? 'bg-[#10B981] text-white' : 'border border-[#34344E] text-transparent'}`}>
                      <CheckCircle2 size={13} className="text-white" />
                    </span>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#885CF6]">
                        {m.quarter}
                      </span>
                      <h3 className={`text-sm font-bold text-white mt-0.5 ${status === 'completed' ? 'line-through opacity-80' : ''}`}>
                        {m.title}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      status === 'completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : status === 'in_progress'
                        ? 'bg-[#885CF6]/15 text-[#C4B5FD] border border-[#885CF6]/30'
                        : 'bg-[#1A1A2A] text-[#71717A]'
                    }`}
                  >
                    {status === 'completed' ? 'Goal reached' : `${progress}% complete`}
                  </span>
                </div>

                <p className="text-xs text-[#A1A1AA] leading-relaxed mb-4 pl-7">
                  {m.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#181826] pl-7">
                  <div className="flex flex-wrap gap-1.5">
                    {m.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded bg-[#141422] border border-[#222236] text-[10px] text-[#A1A1AA]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#885CF6]">
                    <span>{progress}%</span>
                    <div className="w-16 h-1.5 rounded-full bg-[#181828] overflow-hidden">
                      <div className="bg-[#885CF6] h-full rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </div>
            )})}
          </div>
        </div>

        {/* Right Column: Next Strategic Tasks */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white tracking-tight">Milestone Action Items</h2>
            <button
              onClick={() => openAdd('task')}
              className="text-xs font-semibold text-[#885CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1"
            >
              <Plus size={13} />
              <span>Add Task</span>
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg space-y-3">
            <div className="text-xs font-semibold text-[#D4D4D8] mb-2">Pending ({activeTasks.length})</div>
            {activeTasks.length ? (
              <div className="space-y-2">
                {activeTasks.slice(0, 6).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#131320] border border-[#1E1E2C]"
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="w-4 h-4 rounded border border-[#34344E] hover:border-[#885CF6] mt-0.5 flex items-center justify-center text-transparent hover:text-[#885CF6]"
                    >
                      <Circle size={10} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-white truncate">{task.title}</div>
                      <div className="flex items-center gap-2 text-[10px] text-[#71717A] mt-0.5">
                        <span className="text-[#885CF6] font-semibold">{task.priority}</span>
                        <span>·</span>
                        <span>{task.dueAt ? `Due ${task.dueAt}` : 'No deadline'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-[#71717A]">
                No pending tasks. You are completely on track!
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="pt-3 border-t border-[#1C1C2C]">
                <div className="text-[11px] font-semibold text-[#71717A] mb-2">
                  Completed Milestones ({completedTasks.length})
                </div>
                <div className="space-y-1.5">
                  {completedTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="text-xs text-[#52525B] line-through truncate">
                      ✓ {task.title}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Schedule Preview Card */}
          <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
            <div className="flex items-center justify-between mb-3 text-xs font-bold text-white">
              <span>Next Upcoming Interview</span>
              <Calendar size={14} className="text-[#885CF6]" />
            </div>
            {nextInterview ? (
              <div className="p-3 rounded-xl bg-[#141422] border border-[#222236]">
                <div className="text-xs font-bold text-white">{nextInterview.title}</div>
                <div className="text-[11px] text-[#885CF6] mt-1">{format(parseISO(nextInterview.startsAt), 'EEE, MMM d · h:mm a')}</div>
              </div>
            ) : (
              <div className="text-xs text-[#71717A] leading-relaxed">
                No scheduled interviews today. Focus on outreach and mock prep!
              </div>
            )}
          </div>
        </div>
      </div>

      {editingTaskId && (
        <RecordDialog
          type="task"
          recordId={editingTaskId}
          onClose={() => setEditingTaskId(null)}
        />
      )}
    </section>
  )
}
