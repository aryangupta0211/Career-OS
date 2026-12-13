import { format, isFuture, isValid, parseISO } from 'date-fns'
import {
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  Plus,
} from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { useCareerData } from '../../../app/providers/useCareerData'
import type { AppShellContext } from '../../../shared/types'

export function PlannerPage() {
  const { data, toggleTask } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const activeTasks = data.tasks.filter((task) => !task.done)
  const completedTasks = data.tasks.filter((task) => task.done)
  const activeApplications = data.applications.filter((application) =>
    !['Offer', 'Rejected'].includes(application.status)
  )
  const nextInterview = data.events
    .map((event) => ({ event, date: parseISO(event.startsAt) }))
    .filter(({ event, date }) => event.eventType.toLowerCase() === 'interview' && isValid(date) && isFuture(date))
    .sort((first, second) => first.date.getTime() - second.date.getTime())[0]

  return (
    <section className="directory-page space-y-6">
      <div className="page-title-row">
        <div>
          <p className="eyebrow">CAREER STRATEGY & ROADMAP</p>
          <h1>Career Planner</h1>
          <p className="page-description">Plan your next steps using your real tasks and application pipeline.</p>
        </div>
        <button className="button button-primary" onClick={() => openAdd('task')}>
          <Plus size={16} /> Add Task
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-label="Career planning summary">
        <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Open tasks</span>
            <Compass size={15} className="text-[#885CF6]" />
          </div>
          <div className="text-xl font-bold text-white mt-2">{activeTasks.length}</div>
          <div className="text-[11px] text-[#71717A] mt-1">Tasks still to complete</div>
        </article>
        <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Completed tasks</span>
            <CheckCircle2 size={15} className="text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white mt-2">{completedTasks.length}</div>
          <div className="text-[11px] text-[#71717A] mt-1">Tasks marked complete</div>
        </article>
        <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-medium">
            <span>Active applications</span>
            <span className="text-xs font-mono text-[#885CF6]">Live</span>
          </div>
          <div className="text-xl font-bold text-white mt-2">{activeApplications.length}</div>
          <div className="text-[11px] text-[#71717A] mt-1">Saved through interview stages</div>
        </article>
      </div>

      <article className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
        <div className="flex items-start gap-3">
          <Compass size={18} className="mt-0.5 shrink-0 text-[#885CF6]" />
          <div>
            <h2 className="text-base font-bold text-white">Milestone tracking is not available yet</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
              This workspace does not currently store career milestones or goals. Create tasks to track
              actionable next steps; milestone progress and recommendations are not estimated from unrelated records.
            </p>
            <Link className="mt-3 inline-flex text-xs font-semibold text-[#C4B5FD] hover:text-white" to="/tasks">
              View tasks
            </Link>
          </div>
        </div>
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <section className="lg:col-span-2 space-y-4" aria-labelledby="planner-tasks-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="planner-tasks-title" className="text-lg font-bold text-white tracking-tight">Planning tasks</h2>
            <button
              type="button"
              onClick={() => openAdd('task')}
              className="text-xs font-semibold text-[#885CF6] hover:text-[#A78BFA] transition-colors flex items-center gap-1"
            >
              <Plus size={13} /> Add Task
            </button>
          </div>
          <div className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg">
            <h3 className="text-xs font-semibold text-[#D4D4D8]">Open ({activeTasks.length})</h3>
            {activeTasks.length ? (
              <div className="mt-3 space-y-2">
                {activeTasks.slice(0, 6).map((task) => (
                  <div key={task.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#131320] border border-[#1E1E2C]">
                    <button
                      type="button"
                      aria-label={`Mark ${task.title} complete`}
                      onClick={() => toggleTask(task.id)}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#34344E] text-[#A1A1AA] hover:border-[#885CF6] hover:text-[#885CF6]"
                    >
                      <Circle size={12} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium text-white">{task.title}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#71717A]">
                        <span className="font-semibold text-[#885CF6]">{task.priority}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.dueAt ? `Due ${format(parseISO(task.dueAt), 'MMM d')}` : 'No deadline'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-[#71717A]">No open tasks. Add one to plan your next step.</p>
            )}

            {completedTasks.length > 0 && (
              <div className="mt-4 border-t border-[#1C1C2C] pt-3">
                <h3 className="text-[11px] font-semibold text-[#71717A]">Completed tasks ({completedTasks.length})</h3>
                <div className="mt-2 space-y-2">
                  {completedTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-center gap-2.5 text-xs text-[#71717A]">
                      <button
                        type="button"
                        aria-label={`Reopen ${task.title}`}
                        onClick={() => toggleTask(task.id)}
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-emerald-500/50 text-emerald-400"
                      >
                        <CheckCircle2 size={13} />
                      </button>
                      <span className="truncate line-through">{task.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="p-5 rounded-2xl bg-[#10101A] border border-[#1E1E2C] shadow-lg" aria-labelledby="next-interview-title">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs font-bold text-white">
            <h2 id="next-interview-title">Next upcoming interview</h2>
            <Calendar size={14} className="text-[#885CF6]" />
          </div>
          {nextInterview ? (
            <div className="rounded-xl border border-[#222236] bg-[#141422] p-3">
              <div className="text-xs font-bold text-white">{nextInterview.event.title}</div>
              <div className="mt-1 text-[11px] text-[#885CF6]">
                {format(nextInterview.date, 'EEE, MMM d · h:mm a')}
              </div>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-[#71717A]">No future interview is scheduled.</p>
          )}
        </aside>
      </div>
    </section>
  )
}
