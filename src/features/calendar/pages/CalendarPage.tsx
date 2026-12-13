import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { useCareerData } from '../../../app/providers/useCareerData'
import type { AppShellContext } from '../../../shared/types'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import { Select } from '../../../shared/components/ui'
import { MonthlyCalendar } from '../components/MonthlyCalendar'

export function CalendarPage() {
  const { data, deleteRecord } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const [editing, setEditing] = useState<{ type: 'task' | 'event'; id: string } | null>(null)
  const [calendarFilter, setCalendarFilter] = useState('All items')
  const calendarData = {
    ...data,
    events: data.events.filter((event) => calendarFilter === 'All items'
      || event.eventType.toLowerCase() === calendarFilter.toLowerCase()),
    tasks: data.tasks.filter((task) => calendarFilter === 'All items'
      || calendarFilter === 'Task'
      || (calendarFilter === 'Follow-up Deadline' && task.category.toLowerCase().includes('follow'))),
  }
  const handleDelete = (id: string) => { if (window.confirm('Delete this event? This action cannot be undone.')) deleteRecord('event', id) }
  return <section className="directory-page">
    <div className="page-title-row"><div><p className="eyebrow">PLAN AHEAD</p><h1>Calendar</h1><p className="page-description">Interviews, assessments, tasks and the conversations that move you forward.</p></div><div className="calendar-page-actions"><Select size="sm" aria-label="Filter calendar items" value={calendarFilter} onChange={(event) => setCalendarFilter(event.target.value)} containerClassName="min-w-[165px]" options={['All items', 'Interview', 'Assessment', 'Follow-up Deadline', 'Task'].map((v) => ({ value: v, label: v }))} /><button className="button button-primary" onClick={() => openAdd('event', new Date())}><Plus size={16} /> Add event</button></div></div>
    <div className="panel calendar-page-panel"><MonthlyCalendar data={calendarData} onAdd={openAdd} onOpen={(type, id) => setEditing({ type, id })} onDeleteEvent={handleDelete} /></div>
    {editing && <RecordDialog type={editing.type} recordId={editing.id} onClose={() => setEditing(null)} />}
  </section>
}
