import { useState } from 'react'
import { endOfWeek, isAfter, isBefore, isSameDay, parseISO, startOfDay, startOfToday } from 'date-fns'
import { Check, Circle, Pencil, Plus, Trash2 } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { getCompanyName } from '../../../shared/data/demo'
import { useCareerData } from '../../../app/providers/useCareerData'
import type { AppShellContext } from '../../../shared/types'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import { Select } from '../../../shared/components/ui'
import { taskDueDateLabel } from '../utils/taskDueDate'

export function TasksPage() {
  const { data, toggleTask, deleteRecord } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const today = startOfToday()
  const weekEnd = endOfWeek(today)
  const open = data.tasks.filter((task) => !task.done).sort((first, second) => first.dueAt.localeCompare(second.dueAt))
  const completed = data.tasks.filter((task) => task.done)
  const [timeFilter, setTimeFilter] = useState('All open')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [applicationFilter, setApplicationFilter] = useState('All applications')
  const [editing, setEditing] = useState<string | null>(null)
  const visibleOpen = open.filter((task) => {
    const dueDate = startOfDay(parseISO(task.dueAt))
    const matchesTime = timeFilter === 'All open'
      || (timeFilter === 'Overdue' && isBefore(dueDate, today))
      || (timeFilter === 'Today' && isSameDay(dueDate, today))
      || (timeFilter === 'This Week' && !isBefore(dueDate, today) && !isAfter(dueDate, weekEnd))
      || (timeFilter === 'Later' && isAfter(dueDate, weekEnd))
    return matchesTime
      && (priorityFilter === 'All priorities' || task.priority === priorityFilter)
      && (applicationFilter === 'All applications' || task.applicationId === applicationFilter)
  })
  const handleDelete = (id: string) => {
    if (window.confirm('Delete this task? This action cannot be undone.')) deleteRecord('task', id)
  }
  return <section className="directory-page">
    <div className="page-title-row"><div><p className="eyebrow">STAY ON TRACK</p><h1>Tasks & follow-ups</h1><p className="page-description">A manageable list of thoughtful next steps.</p></div><button className="button button-primary" onClick={() => openAdd('task')}><Plus size={16} /> Add task</button></div>
    <div className="tasks-layout">
      <div className="panel task-board"><PanelTitle title="To do" count={open.length} /><div className="task-board-filters">
        <Select size="sm" aria-label="Filter tasks by date" value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)} containerClassName="min-w-[125px]" options={['All open', 'Overdue', 'Today', 'This Week', 'Later'].map((v) => ({ value: v, label: v }))} />
        <Select size="sm" aria-label="Filter tasks by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} containerClassName="min-w-[130px]" options={['All priorities', 'High', 'Medium', 'Low'].map((v) => ({ value: v, label: v }))} />
        <Select size="sm" aria-label="Filter tasks by application" value={applicationFilter} onChange={(event) => setApplicationFilter(event.target.value)} containerClassName="min-w-[160px]" options={[{ value: 'All applications', label: 'All applications' }, ...data.applications.map((application) => ({ value: application.id, label: application.jobTitle }))]} />
      </div><div className="full-task-list">{visibleOpen.map((task) => {
        const overdue = isBefore(parseISO(task.dueAt), today)
        return <div className="full-task-row" key={task.id}><button className="task-check" aria-label="Mark task complete" onClick={() => toggleTask(task.id)}><Check size={12} /></button><div className="full-task-copy"><strong>{task.title}</strong><span>{getCompanyName(data, task.companyId)}</span></div><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><time className={overdue ? 'overdue-date' : ''}>{overdue ? 'Overdue' : taskDueDateLabel(task.dueAt)}</time><button className="row-delete-button" aria-label={`Edit task ${task.title}`} onClick={() => setEditing(task.id)}><Pencil size={14} /></button><button className="row-delete-button" aria-label={`Delete ${task.title}`} onClick={() => handleDelete(task.id)}><Trash2 size={14} /></button></div>
      })}{!visibleOpen.length && <DirectoryEmpty text={open.length ? 'No tasks match these filters.' : 'Nothing on your list. You’re all caught up.'} />}</div></div>
      <div className="panel task-board"><PanelTitle title="Completed" count={completed.length} /><div className="full-task-list">{completed.map((task) => <div className="full-task-row completed-task" key={task.id}><button className="task-check checked" aria-label="Reopen task" onClick={() => toggleTask(task.id)}><Check size={12} /></button><div className="full-task-copy"><strong>{task.title}</strong><span>{getCompanyName(data, task.companyId)}</span></div><button className="row-delete-button" aria-label={`Edit task ${task.title}`} onClick={() => setEditing(task.id)}><Pencil size={14} /></button><button className="row-delete-button" aria-label={`Delete ${task.title}`} onClick={() => handleDelete(task.id)}><Trash2 size={14} /></button></div>)}{!completed.length && <DirectoryEmpty text="Completed tasks will appear here." />}</div></div>
    </div>
    {editing && <RecordDialog type="task" recordId={editing} onClose={() => setEditing(null)} />}
  </section>
}

function PanelTitle({ title, count }: { title: string; count: number }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{count} {count === 1 ? 'item' : 'items'}</p></div></div>
}

function DirectoryEmpty({ text }: { text: string }) {
  return <div className="empty-state"><span><Circle size={17} /></span><p>{text}</p></div>
}
