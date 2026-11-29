import { useMemo, useState, type FormEvent } from 'react'
import { addDays, differenceInCalendarDays, format, isValid, parseISO, startOfToday } from 'date-fns'
import { ArrowUpRight, BriefcaseBusiness, CalendarClock, Grid2X2, List, Mail, MapPin, Pencil, Phone, Plus, Search, Users, X } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { RecordDialog } from '../components/RecordDialog'
import { getCompanyName } from '../data/demo'
import { useCareerData } from '../context/useCareerData'
import { formatWorkspaceDate } from '../lib/workspacePreferences'
import type { AppShellContext, ApplicationStatus, Company, Contact } from '../types'

function companyMatches(company: Company, query: string) {
  return `${company.name} ${company.location} ${company.industry} ${company.website} ${company.tags.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())
}

function companyApplicationCount(applications: ReturnType<typeof useCareerData>['data']['applications'], companyId: string) {
  return applications.filter((application) => application.companyId === companyId && !['Offer', 'Rejected'].includes(application.status)).length
}

export function CompaniesPage() {
  const { data, addRecord } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const [query, setQuery] = useState('')
  const [tagFilter, setTagFilter] = useState('All tags')
  const [applicationFilter, setApplicationFilter] = useState('Any pipeline')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [quickAdd, setQuickAdd] = useState<{ companyId: string; type: 'application' | 'contact' } | null>(null)
  const [quickTitle, setQuickTitle] = useState('')
  const [quickRole, setQuickRole] = useState('')
  const [quickStage, setQuickStage] = useState<ApplicationStatus>('Saved')
  const [quickError, setQuickError] = useState('')
  const companies = useMemo(() => data.companies.filter((company) => {
    const count = companyApplicationCount(data.applications, company.id)
    return companyMatches(company, query)
      && (tagFilter === 'All tags' || company.tags.includes(tagFilter))
      && (applicationFilter === 'Any pipeline'
        || (applicationFilter === 'Has active applications' && count > 0)
        || (applicationFilter === 'No active applications' && count === 0))
  }), [applicationFilter, data.applications, data.companies, query, tagFilter])
  const selectedCompany = data.companies.find((company) => company.id === selectedId)
  const tags = [...new Set(data.companies.flatMap((company) => company.tags))]

  const saveQuickAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!quickAdd) return
    if (!quickTitle.trim()) {
      setQuickError(quickAdd.type === 'application' ? 'Enter a job title.' : 'Enter a contact name.')
      return
    }
    setQuickError('')
    const today = format(new Date(), 'yyyy-MM-dd')
    if (quickAdd.type === 'application') {
      addRecord('application', {
        companyId: quickAdd.companyId, jobTitle: quickTitle.trim(), status: quickStage, appliedAt: today,
        nextAction: '', nextFollowUpAt: '', location: '', jobDescription: '', prepNotes: '', jobUrl: '',
        applicationUrl: '', jobType: 'Full-time', workArrangement: 'Remote', resumeReference: '', notes: '',
      })
    } else {
      addRecord('contact', {
        companyId: quickAdd.companyId, name: quickTitle.trim(), jobTitle: quickRole.trim(), status: 'Not connected',
        lastContactedAt: '', tags: '', linkedinUrl: '', email: '', phone: '', connectionRequestedAt: '',
        connectionAcceptedAt: '', nextFollowUpAt: '', notes: '',
      })
    }
    setQuickAdd(null)
    setQuickTitle('')
    setQuickRole('')
  }

  return <section className="directory-page networking-page">
    <div className="page-title-row"><div><p className="eyebrow">YOUR TARGET NETWORK</p><h1>Companies</h1><p className="page-description">Build a focused list of teams and opportunities worth pursuing.</p></div><button className="button button-primary" onClick={() => openAdd('company')}><Plus size={16} /> Add company</button></div>
    <div className="networking-toolbar">
      <label className="directory-search"><Search size={15} /><input aria-label="Search companies" placeholder="Search name, location, industry..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="networking-toolbar-actions">
        <select aria-label="Filter companies by active applications" value={applicationFilter} onChange={(event) => setApplicationFilter(event.target.value)}><option>Any pipeline</option><option>Has active applications</option><option>No active applications</option></select>
        <select aria-label="Filter companies by tag" value={tagFilter} onChange={(event) => setTagFilter(event.target.value)}><option>All tags</option>{tags.map((tag) => <option key={tag}>{tag}</option>)}</select>
        <div className="applications-view-toggle" role="group" aria-label="Company view">
          <button type="button" aria-pressed={view === 'grid'} className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')}><Grid2X2 size={15} /> Grid</button>
          <button type="button" aria-pressed={view === 'list'} className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><List size={15} /> Table</button>
        </div>
      </div>
    </div>
    {companies.length ? view === 'grid' ? <div className="networking-company-grid">
      {companies.map((company) => <article className="networking-company-card" key={company.id}>
        <button className="networking-card-main" onClick={() => setSelectedId(company.id)}>
          <span className="networking-company-avatar">{company.name.slice(0, 1).toUpperCase()}</span>
          <span className="networking-company-name">{company.name}</span>
          <span className="networking-company-industry">{company.industry || 'Industry not set'}</span>
        </button>
        <div className="networking-card-location"><MapPin size={13} />{company.location || 'Location not set'}</div>
        <div className="networking-company-footer"><span><BriefcaseBusiness size={13} />{companyApplicationCount(data.applications, company.id)} active applications</span>
          {company.website && <a href={company.website} target="_blank" rel="noreferrer" aria-label={`Visit ${company.name} website`}><ArrowUpRight size={14} /></a>}
        </div>
        <div className="networking-tags">{company.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      </article>)}
    </div> : <div className="panel application-list-panel"><div className="directory-table-wrap"><table className="directory-table"><thead><tr><th>Company</th><th>Industry</th><th>Location</th><th>Active applications</th><th>Tags</th><th /></tr></thead><tbody>
      {companies.map((company) => <tr key={company.id}><td><button className="company-cell directory-row-open" onClick={() => setSelectedId(company.id)}><span className="company-avatar">{company.name.slice(0, 1)}</span><strong>{company.name}</strong></button></td><td>{company.industry || '—'}</td><td>{company.location || '—'}</td><td>{companyApplicationCount(data.applications, company.id)}</td><td>{company.tags.join(', ') || '—'}</td><td><button className="row-action-button" onClick={() => setEditingId(company.id)}>Edit</button></td></tr>)}
    </tbody></table></div></div> : <div className="directory-empty"><span><Search size={20} /></span><h3>No matching companies</h3><p>Try another search or add your first target company.</p><button className="button button-secondary" onClick={() => openAdd('company')}><Plus size={15} /> Add company</button></div>}

    {selectedCompany && <div className="networking-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null) }}>
      <aside className="networking-drawer" role="dialog" aria-modal="true" aria-labelledby="company-drawer-title">
        <header className="networking-drawer-header"><div><span className="networking-company-avatar">{selectedCompany.name.slice(0, 1).toUpperCase()}</span><div><p className="eyebrow">COMPANY PROFILE</p><h2 id="company-drawer-title">{selectedCompany.name}</h2><p>{selectedCompany.industry || 'Industry not set'}{selectedCompany.location ? ` · ${selectedCompany.location}` : ''}</p></div></div><button className="icon-button" aria-label="Close company details" onClick={() => setSelectedId(null)}><X size={18} /></button></header>
        <div className="networking-drawer-content">
          <div className="networking-drawer-actions"><button className="row-action-button" onClick={() => setEditingId(selectedCompany.id)}><Pencil size={13} /> Edit company</button>
            <button className="button button-secondary" onClick={() => { setQuickAdd({ companyId: selectedCompany.id, type: 'application' }); setQuickTitle(''); setQuickError('') }}><Plus size={13} /> Add application</button>
            <button className="button button-secondary" onClick={() => { setQuickAdd({ companyId: selectedCompany.id, type: 'contact' }); setQuickTitle(''); setQuickError('') }}><Plus size={13} /> Add contact</button>
          </div>
          {selectedCompany.website && <a className="networking-website" href={selectedCompany.website} target="_blank" rel="noreferrer"><ArrowUpRight size={14} />{selectedCompany.website}</a>}
          <section className="networking-detail-section"><h3>Overview & notes</h3><p>{selectedCompany.notes || 'No company overview or notes have been added.'}</p><div className="networking-tags">{selectedCompany.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></section>
          <section className="networking-detail-section"><h3>Applications <span>{data.applications.filter((application) => application.companyId === selectedCompany.id).length}</span></h3>
            {data.applications.filter((application) => application.companyId === selectedCompany.id).map((application) => <div className="networking-related-row" key={application.id}><div><strong>{application.jobTitle}</strong><small>{application.location || 'Location not set'}</small></div><span className={`status-badge status-${application.status.toLowerCase()}`}><i />{application.status === 'Saved' ? 'Wishlist' : application.status}</span></div>)}
            {!data.applications.some((application) => application.companyId === selectedCompany.id) && <p className="application-detail-muted">No linked applications yet.</p>}
          </section>
          <section className="networking-detail-section"><h3>Contacts <span>{data.contacts.filter((contact) => contact.companyId === selectedCompany.id).length}</span></h3>
            {data.contacts.filter((contact) => contact.companyId === selectedCompany.id).map((contact) => <div className="networking-related-row" key={contact.id}><div><strong>{contact.name}</strong><small>{contact.jobTitle || 'Role not set'}</small></div><span>{contact.email || contact.status}</span></div>)}
            {!data.contacts.some((contact) => contact.companyId === selectedCompany.id) && <p className="application-detail-muted">No linked contacts yet.</p>}
          </section>
        </div>
      </aside>
    </div>}
    {quickAdd && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickAdd(null) }}><form className="dialog networking-quick-form" role="dialog" aria-modal="true" aria-labelledby="networking-quick-title" onSubmit={saveQuickAdd}>
      <div className="dialog-heading"><div><p className="eyebrow">QUICK CREATE · {getCompanyName(data, quickAdd.companyId)}</p><h2 id="networking-quick-title">Add {quickAdd.type}</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setQuickAdd(null)}><X size={18} /></button></div>
      {quickError && <p className="form-error" role="alert">{quickError}</p>}
      <label>{quickAdd.type === 'application' ? 'Job title' : 'Contact name'}<input autoFocus required aria-invalid={Boolean(quickError)} value={quickTitle} onChange={(event) => { setQuickTitle(event.target.value); setQuickError('') }} /></label>
      {quickAdd.type === 'application' ? <label>Stage<select value={quickStage} onChange={(event) => setQuickStage(event.target.value as ApplicationStatus)}>{(['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'] as const).map((stage) => <option key={stage} value={stage}>{stage === 'Saved' ? 'Wishlist' : stage}</option>)}</select></label> : <label>Role / title<input value={quickRole} onChange={(event) => setQuickRole(event.target.value)} /></label>}
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setQuickAdd(null)}>Cancel</button><button type="submit" className="button button-primary">Create</button></div>
    </form></div>}
    {editingId && <RecordDialog type="company" recordId={editingId} onClose={() => setEditingId(null)} />}
  </section>
}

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
        <select aria-label="Filter contacts by relationship" value={relationshipFilter} onChange={(event) => setRelationshipFilter(event.target.value)}><option>All relationships</option>{relationshipTypes.map((type) => <option key={type}>{type}</option>)}</select>
        <select aria-label="Filter contacts by company" value={companyFilter} onChange={(event) => setCompanyFilter(event.target.value)}><option>All companies</option>{data.companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select>
        <select aria-label="Filter contacts by last contacted date" value={recentFilter} onChange={(event) => setRecentFilter(event.target.value)}><option>Any contact date</option><option>Never contacted</option><option>Within 7 days</option><option>Within 30 days</option></select>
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
