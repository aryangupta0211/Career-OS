import { useMemo, useState, type FormEvent } from 'react'
import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfToday } from 'date-fns'
import { ArrowUpRight, CalendarClock, Mail, Pencil, Phone, Plus, Search, Users, X } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import { Select } from '../../../shared/components/ui'
import { getCompanyName } from '../../../shared/data/demo'
import { useCareerData } from '../../../app/providers/useCareerData'
import { formatWorkspaceDate } from '../../../shared/lib/workspacePreferences'
import type { AppShellContext, Contact } from '../../../shared/types'

const relationshipTypes = ['Recruiter', 'Hiring Manager', 'Referral', 'Peer'] as const

export function ContactsPage() {
  const { data, addRecord } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const [query, setQuery] = useState('')
  const [companyFilter, setCompanyFilter] = useState('All companies')
  const [relationshipFilter, setRelationshipFilter] = useState('All relationships')
  const [recentFilter, setRecentFilter] = useState('Any contact date')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [followUpFor, setFollowUpFor] = useState<Contact | null>(null)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDueAt, setTaskDueAt] = useState('')
  const selectedContact = data.contacts.find((contact) => contact.id === selectedId)

  const contacts = useMemo(() => data.contacts.filter((contact) => {
    const haystack = `${contact.name} ${contact.jobTitle} ${getCompanyName(data, contact.companyId)} ${contact.email} ${contact.phone} ${contact.tags.join(' ')}`.toLowerCase()
    const days = contact.lastContactedAt ? differenceInCalendarDays(startOfToday(), parseISO(contact.lastContactedAt)) : null
    const hasRelationship = relationshipFilter === 'All relationships' || contact.tags.some((tag) => tag.toLowerCase() === relationshipFilter.toLowerCase())
    const recent = recentFilter === 'Any contact date'
      || (recentFilter === 'Never contacted' && !contact.lastContactedAt)
      || (recentFilter === 'Within 7 days' && days !== null && days <= 7 && days >= 0)
      || (recentFilter === 'Within 30 days' && days !== null && days <= 30 && days >= 0)
    return haystack.includes(query.trim().toLowerCase())
      && (companyFilter === 'All companies' || contact.companyId === companyFilter)
      && hasRelationship && recent
  }), [companyFilter, data, query, recentFilter, relationshipFilter])

  const createFollowUp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!followUpFor || !taskTitle.trim()) return
    addRecord('task', {
      title: taskTitle.trim(), companyId: followUpFor.companyId, dueAt: taskDueAt,
      priority: 'Medium', description: '', contactId: followUpFor.id, applicationId: '', category: 'Follow-up',
    })
    setFollowUpFor(null)
    setTaskTitle('')
  }

  const contactActivities = selectedContact ? data.activities.filter((item) => item.contactId === selectedContact.id).sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)) : []
  const linkedApplications = selectedContact ? data.applications.filter((item) => item.companyId === selectedContact.companyId) : []

  return <section className="directory-page networking-page">
    <div className="page-title-row"><div><p className="eyebrow">RELATIONSHIPS THAT MOVE YOU FORWARD</p><h1>Contacts</h1><p className="page-description">Keep meaningful connections warm and make thoughtful follow-ups.</p></div><button className="button button-primary" onClick={() => openAdd('contact')}><Plus size={16} /> Add contact</button></div>
    <div className="networking-toolbar">
      <label className="directory-search"><Search size={15} /><input aria-label="Search contacts" placeholder="Search name, role, email..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="networking-toolbar-actions">
        <Select
          size="sm"
          aria-label="Filter contacts by relationship"
          value={relationshipFilter}
          onChange={(event) => setRelationshipFilter(event.target.value)}
          containerClassName="min-w-[160px]"
          options={[
            { value: 'All relationships', label: 'All relationships' },
            ...relationshipTypes.map((type) => ({ value: type, label: type })),
          ]}
        />
        <Select
          size="sm"
          aria-label="Filter contacts by company"
          value={companyFilter}
          onChange={(event) => setCompanyFilter(event.target.value)}
          containerClassName="min-w-[150px]"
          options={[
            { value: 'All companies', label: 'All companies' },
            ...data.companies.map((company) => ({ value: company.id, label: company.name })),
          ]}
        />
        <Select
          size="sm"
          aria-label="Filter contacts by last contacted date"
          value={recentFilter}
          onChange={(event) => setRecentFilter(event.target.value)}
          containerClassName="min-w-[160px]"
          options={[
            { value: 'Any contact date', label: 'Any contact date' },
            { value: 'Never contacted', label: 'Never contacted' },
            { value: 'Within 7 days', label: 'Within 7 days' },
            { value: 'Within 30 days', label: 'Within 30 days' },
          ]}
        />
      </div>
    </div>
    <div className="networking-contact-grid">{contacts.map((contact) => <article className="networking-contact-card" key={contact.id}>
      <button className="networking-contact-open" onClick={() => setSelectedId(contact.id)}><span className="networking-contact-avatar">{contact.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span><strong>{contact.name}</strong><small>{contact.jobTitle || 'Role not set'}</small></span></button>
      <span className="networking-contact-company">{getCompanyName(data, contact.companyId)}</span>
      <div className="networking-contact-details">{contact.email && <a href={`mailto:${contact.email}`}><Mail size={13} />{contact.email}</a>}{contact.phone && <a href={`tel:${contact.phone}`}><Phone size={13} />{contact.phone}</a>}</div>
      <div className="networking-contact-footer"><span>{contact.tags[0] || contact.status || 'Contact'}</span><span>{contact.lastContactedAt ? `Last contact ${formatWorkspaceDate(contact.lastContactedAt, 'MMM d')}` : 'Not contacted yet'}</span></div>
      <div className="networking-contact-actions"><button className="row-action-button" onClick={() => setSelectedId(contact.id)}>Details</button>{contact.linkedinUrl && <a className="row-action-button" href={contact.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a>}<button className="row-delete-button" aria-label={`Edit ${contact.name}`} onClick={() => setEditingId(contact.id)}><Pencil size={14} /></button></div>
    </article>)}</div>
    {!contacts.length && <div className="directory-empty"><span><Users size={20} /></span><h3>No matching contacts</h3><p>Adjust your filters or add a new professional connection.</p><button className="button button-secondary" onClick={() => openAdd('contact')}><Plus size={15} /> Add contact</button></div>}

    {selectedContact && <div className="networking-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null) }}><aside className="networking-drawer" role="dialog" aria-modal="true" aria-labelledby="contact-drawer-title">
      <header className="networking-drawer-header"><div><span className="networking-contact-avatar">{selectedContact.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><p className="eyebrow">NETWORK CONTACT</p><h2 id="contact-drawer-title">{selectedContact.name}</h2><p>{selectedContact.jobTitle || 'Role not set'} · {getCompanyName(data, selectedContact.companyId)}</p></div></div><button className="icon-button" aria-label="Close contact details" onClick={() => setSelectedId(null)}><X size={18} /></button></header>
      <div className="networking-drawer-content">
        <div className="networking-drawer-actions"><button className="row-action-button" onClick={() => setEditingId(selectedContact.id)}><Pencil size={13} /> Edit contact</button><button className="button button-primary" onClick={() => { setFollowUpFor(selectedContact); setTaskTitle(`Follow up with ${selectedContact.name}`); setTaskDueAt(format(addDays(new Date(), 1), 'yyyy-MM-dd')) }}><CalendarClock size={14} /> Add follow-up</button></div>
        <section className="networking-detail-section"><h3>Contact details</h3><p>{selectedContact.email || 'Email not set'}{selectedContact.phone ? ` · ${selectedContact.phone}` : ''}</p>{selectedContact.linkedinUrl && <a className="networking-website" href={selectedContact.linkedinUrl} target="_blank" rel="noreferrer"><ArrowUpRight size={14} /> LinkedIn profile</a>}</section>
        <section className="networking-detail-section"><h3>Relationship history</h3>
          {[...contactActivities, ...(selectedContact.lastContactedAt ? [{ id: `${selectedContact.id}-last-contact`, type: 'CONTACTED', description: 'Last contacted', occurredAt: selectedContact.lastContactedAt }] : [])].map((activity) => {
            const date = parseISO(activity.occurredAt)
            return <div className="networking-history-row" key={activity.id}><span /><div><strong>{activity.description}</strong><small>{isValid(date) ? formatWorkspaceDate(activity.occurredAt) : 'Date not set'}</small></div></div>
          })}
          {!contactActivities.length && !selectedContact.lastContactedAt && <p className="application-detail-muted">No interaction history recorded yet.</p>}
        </section>
        <section className="networking-detail-section"><h3>Company applications <span>{linkedApplications.length}</span></h3>{linkedApplications.map((application) => <div className="networking-related-row" key={application.id}><div><strong>{application.jobTitle}</strong><small>{getCompanyName(data, application.companyId)}</small></div><span className={`status-badge status-${application.status.toLowerCase()}`}><i />{application.status}</span></div>)}{!linkedApplications.length && <p className="application-detail-muted">No applications at this company.</p>}</section>
        <section className="networking-detail-section"><h3>Follow-up tasks</h3>{data.tasks.filter((task) => task.contactId === selectedContact.id).map((task) => <div className="networking-related-row" key={task.id}><div><strong>{task.title}</strong><small>{task.done ? 'Completed' : `Due ${task.dueAt}`}</small></div><span>{task.priority}</span></div>)}{!data.tasks.some((task) => task.contactId === selectedContact.id) && <p className="application-detail-muted">No follow-up tasks linked.</p>}</section>
      </div>
    </aside></div>}
    {followUpFor && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFollowUpFor(null) }}><form className="dialog networking-quick-form" role="dialog" aria-modal="true" aria-labelledby="contact-followup-title" onSubmit={createFollowUp}><div className="dialog-heading"><div><p className="eyebrow">FOLLOW-UP · {followUpFor.name}</p><h2 id="contact-followup-title">Create reminder</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setFollowUpFor(null)}><X size={18} /></button></div><label>Task title<input required autoFocus value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} /></label><label>Due date<input required type="date" value={taskDueAt} onChange={(event) => setTaskDueAt(event.target.value)} /></label><p className="application-detail-muted">This medium-priority task will be linked to this contact and company.</p><div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setFollowUpFor(null)}>Cancel</button><button className="button button-primary" type="submit">Create reminder</button></div></form></div>}
    {editingId && <RecordDialog type="contact" recordId={editingId} onClose={() => setEditingId(null)} />}
  </section>
}
