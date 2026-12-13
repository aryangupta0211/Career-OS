import { useEffect, useMemo, useState } from 'react'
import { differenceInCalendarDays, isFuture, isValid, parseISO, startOfToday } from 'date-fns'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BriefcaseBusiness, CalendarDays, Clock3, ExternalLink, FileText, LayoutGrid, List, MapPin, Pencil, Plus, Search, X } from 'lucide-react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { ApplicationDocumentsTab } from '../components/ApplicationDocumentsTab'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import { Select } from '../../../shared/components/ui'
import { getCompanyName } from '../../../shared/data/demo'
import { useCareerData } from '../../../app/providers/useCareerData'
import { formatWorkspaceDate, readWorkspacePreferences } from '../../../shared/lib/workspacePreferences'
import type { Application, ApplicationStatus, AppShellContext } from '../../../shared/types'

const stages: ApplicationStatus[] = ['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']
const stageLabels: Record<ApplicationStatus, string> = {
  Saved: 'Wishlist',
  Applied: 'Applied',
  Assessment: 'Assessment',
  Interview: 'Interview',
  Offer: 'Offer',
  Rejected: 'Rejected',
}

function applicationFields(application: Application, status: ApplicationStatus): Record<string, string> {
  return {
    companyId: application.companyId,
    jobTitle: application.jobTitle,
    status,
    appliedAt: application.appliedAt,
    nextAction: application.nextAction,
    nextFollowUpAt: application.nextFollowUpAt,
    location: application.location,
    jobDescription: application.jobDescription,
    prepNotes: application.prepNotes,
    jobUrl: application.jobUrl,
    applicationUrl: application.applicationUrl,
    jobType: application.jobType,
    workArrangement: application.workArrangement,
    resumeReference: application.resumeReference,
    notes: application.notes,
  }
}

function formatDate(value: string, pattern: string) {
  const date = parseISO(value)
  return isValid(date) ? formatWorkspaceDate(value, pattern) : 'Date not set'
}

export function ApplicationsPage() {
  const { data, updateRecord } = useCareerData()
  const { openAdd } = useOutletContext<AppShellContext>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView] = useState<'board' | 'list'>(() => readWorkspacePreferences().applicationView)
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const query = searchParams.get('q') ?? ''

  const visibleApplications = useMemo(() => {
    const term = query.trim().toLowerCase()
    return data.applications.filter((application) => {
      const company = getCompanyName(data, application.companyId)
      const companyTags = data.companies.find((item) => item.id === application.companyId)?.tags ?? []
      const matchesQuery = !term || [
        application.jobTitle, company, application.location, application.jobType,
        application.workArrangement, ...companyTags,
      ].join(' ').toLowerCase().includes(term)
      return matchesQuery && (statusFilter === 'All' || application.status === statusFilter)
    })
  }, [data, query, statusFilter])

  const selectedApplication = data.applications.find((application) => application.id === selectedId)

  useEffect(() => {
    if (!selectedId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedId(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [selectedId])

  const changeStage = (application: Application, status: ApplicationStatus) => {
    if (application.status !== status) updateRecord('application', application.id, applicationFields(application, status))
  }

  const stageDuration = (application: Application) => {
    const statusChange = data.activities
      .filter((activity) => activity.applicationId === application.id && activity.type.toLowerCase().includes('status_changed'))
      .sort((first, second) => second.occurredAt.localeCompare(first.occurredAt))[0]
    const start = statusChange?.occurredAt ?? application.appliedAt
    const date = parseISO(start)
    return isValid(date) ? Math.max(0, differenceInCalendarDays(startOfToday(), date)) : 0
  }

  const interviewsFor = (applicationId: string) => data.events
    .filter((event) => event.applicationId === applicationId && ['interview', 'assessment'].includes(event.eventType.toLowerCase()))
    .sort((first, second) => first.startsAt.localeCompare(second.startsAt))

  const renderCard = (application: Application) => {
    const company = data.companies.find((item) => item.id === application.companyId)
    const upcoming = interviewsFor(application.id).find((event) => isFuture(parseISO(event.startsAt)))
    const position = stages.indexOf(application.status)
    const days = stageDuration(application)
    return <article
      className="application-kanban-card"
      key={application.id}
      draggable
      onDragStart={() => setDraggingId(application.id)}
      onDragEnd={() => setDraggingId(null)}
      onClick={() => setSelectedId(application.id)}
    >
      <div className="application-card-heading">
        <span className="company-avatar">{(company?.name ?? 'I').slice(0, 1).toUpperCase()}</span>
        <span className="application-company">{company?.name ?? 'Independent'}</span>
        <button className="row-delete-button" aria-label={`Edit ${application.jobTitle}`} onClick={(event) => { event.stopPropagation(); setEditingId(application.id) }}><Pencil size={14} /></button>
      </div>
      <h3>{application.jobTitle}</h3>
      <div className="application-card-meta">
        {application.location && <span><MapPin size={13} />{application.location}</span>}
        {application.jobType && <span className="application-tag">{application.jobType}</span>}
        {application.workArrangement && <span className="application-tag">{application.workArrangement}</span>}
        {company?.tags.slice(0, 2).map((tag) => <span className="application-tag" key={tag}>{tag}</span>)}
      </div>
      <div className="application-card-footer">
        <span title="Estimated from the latest recorded status update, or application date if there is no status history"><Clock3 size={13} />{days}d in stage*</span>
        {upcoming && <span><CalendarDays size={13} />{formatDate(upcoming.startsAt, 'MMM d')}</span>}
      </div>
      <div className="application-card-controls" onClick={(event) => event.stopPropagation()}>
        <button type="button" aria-label={`Move ${application.jobTitle} to previous stage`} disabled={position <= 0} onClick={() => changeStage(application, stages[position - 1]!)}><ArrowLeft size={14} /> Previous</button>
        <button type="button" aria-label={`Move ${application.jobTitle} to next stage`} disabled={position < 0 || position >= stages.length - 1} onClick={() => changeStage(application, stages[position + 1]!)}>Next <ArrowRight size={14} /></button>
      </div>
    </article>
  }

  return <section className="directory-page applications-page">
    <div className="page-title-row">
      <div><p className="eyebrow">YOUR CAREER WORKSPACE</p><h1>Applications</h1><p className="page-description">Keep every opportunity moving, from wishlist to offer.</p></div>
      <button className="button button-primary" onClick={() => openAdd('application')}><Plus size={16} /> Add application</button>
    </div>
    <div className="applications-summary">
      <div><span>Total applications</span><strong>{data.applications.length}</strong></div>
      <div><span>In progress</span><strong>{data.applications.filter((item) => !['Offer', 'Rejected'].includes(item.status)).length}</strong></div>
      <div><span>Interviews</span><strong>{data.applications.filter((item) => item.status === 'Interview').length}</strong></div>
      <div><span>Offers</span><strong>{data.applications.filter((item) => item.status === 'Offer').length}</strong></div>
    </div>
    <div className="applications-toolbar">
      <label className="directory-search"><Search size={15} /><input aria-label="Search applications" placeholder="Search role, company, location..." value={query} onChange={(event) => setSearchParams(event.target.value ? { q: event.target.value } : {})} /></label>
      <div className="applications-toolbar-actions">
        <Select
          size="sm"
          aria-label="Filter by application stage"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as ApplicationStatus | 'All')}
          containerClassName="min-w-[140px]"
          options={[
            { value: 'All', label: 'All stages' },
            ...stages.map((stage) => ({ value: stage, label: stageLabels[stage] })),
          ]}
        />
        <div className="applications-view-toggle" role="group" aria-label="Application view">
          <button type="button" aria-pressed={view === 'board'} className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}><LayoutGrid size={15} /> Board</button>
          <button type="button" aria-pressed={view === 'list'} className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}><List size={15} /> List</button>
        </div>
      </div>
    </div>

    {view === 'board' ? <div className="application-board">
      {stages.map((stage) => {
        const cards = visibleApplications.filter((application) => application.status === stage)
        return <section
          className="application-stage-column"
          key={stage}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            const application = data.applications.find((item) => item.id === draggingId)
            if (application) changeStage(application, stage)
            setDraggingId(null)
          }}
        >
          <header><span className={`status-badge status-${stage.toLowerCase()}`}><i />{stageLabels[stage]}</span><span className="application-stage-count">{cards.length}</span></header>
          <div className="application-stage-cards">{cards.map(renderCard)}
            {!cards.length && <div className="application-stage-empty">{visibleApplications.length ? 'Drop an application here' : 'No applications'}</div>}
          </div>
        </section>
      })}
    </div> : <div className="panel application-list-panel">
      {visibleApplications.length ? <div className="directory-table-wrap"><table className="directory-table application-list-table">
        <thead><tr><th>Role</th><th>Company</th><th>Stage</th><th>Location</th><th>Next interview</th><th>Days in stage*</th><th /></tr></thead>
        <tbody>{visibleApplications.map((application) => {
          const company = data.companies.find((item) => item.id === application.companyId)
          const upcoming = interviewsFor(application.id).find((event) => isFuture(parseISO(event.startsAt)))
          return <tr key={application.id}>
            <td><button className="company-cell directory-row-open" onClick={() => setSelectedId(application.id)}><span className="company-avatar">{(company?.name ?? 'I').slice(0, 1).toUpperCase()}</span><span><strong>{application.jobTitle}</strong><small>{application.jobType || 'Role'}</small></span></button></td>
            <td>{company?.name ?? 'Independent'}</td>
            <td>
              <Select
                size="sm"
                className={`application-stage-select status-${application.status.toLowerCase()}`}
                aria-label={`Stage for ${application.jobTitle}`}
                value={application.status}
                onChange={(event) => changeStage(application, event.target.value as ApplicationStatus)}
                containerClassName="min-w-[130px]"
                options={stages.map((stage) => ({ value: stage, label: stageLabels[stage] }))}
              />
            </td>
            <td>{application.location || '—'}</td>
            <td>{upcoming ? formatDate(upcoming.startsAt, 'MMM d, yyyy') : '—'}</td>
            <td>{stageDuration(application)}d</td>
            <td><button className="row-action-button" onClick={() => setSelectedId(application.id)}>Details</button></td>
          </tr>
        })}</tbody>
      </table></div> : <div className="directory-empty"><span><Search size={20} /></span><h3>No matching applications</h3><p>Try changing your search or stage filter, or add an application.</p><button className="button button-secondary" onClick={() => openAdd('application')}><Plus size={15} /> Add application</button></div>}
    </div>}
    <p className="application-duration-note">* Stage duration is estimated from the latest recorded status activity, or the application date when stage history is unavailable.</p>

    {selectedApplication && <div className="application-drawer-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null) }}>
      <aside className="application-drawer" role="dialog" aria-modal="true" aria-labelledby="application-drawer-title">
        <header className="application-drawer-header">
          <div><p className="eyebrow">APPLICATION DETAILS</p><h2 id="application-drawer-title">{selectedApplication.jobTitle}</h2><p>{getCompanyName(data, selectedApplication.companyId)}</p></div>
          <button className="icon-button" aria-label="Close application details" onClick={() => setSelectedId(null)}><X size={18} /></button>
        </header>
        <div className="application-drawer-content">
          <div className="application-drawer-actions">
            <span className={`status-badge status-${selectedApplication.status.toLowerCase()}`}><i />{stageLabels[selectedApplication.status]}</span>
            <button className="row-action-button" onClick={() => setEditingId(selectedApplication.id)}><Pencil size={13} /> Edit application</button>
          </div>
          <section className="application-detail-section">
            <h3><BriefcaseBusiness size={15} /> Role overview</h3>
            <dl className="application-detail-grid">
              <div><dt>Location</dt><dd>{selectedApplication.location || 'Not set'}</dd></div>
              <div><dt>Job type</dt><dd>{selectedApplication.jobType || 'Not set'}</dd></div>
              <div><dt>Work arrangement</dt><dd>{selectedApplication.workArrangement || 'Not set'}</dd></div>
              <div><dt>Applied</dt><dd>{formatDate(selectedApplication.appliedAt, 'MMM d, yyyy')}</dd></div>
            </dl>
            {selectedApplication.jobDescription ? <p className="application-role-description">{selectedApplication.jobDescription}</p> : <p className="application-detail-muted">No role description has been added.</p>}
            {selectedApplication.jobUrl && <a className="application-external-link" href={selectedApplication.jobUrl} target="_blank" rel="noreferrer"><ExternalLink size={14} /> View job posting</a>}
          </section>
          <section className="application-detail-section">
            <h3><BriefcaseBusiness size={15} /> Company & contacts</h3>
            <div className="application-linked-company"><span className="company-avatar">{getCompanyName(data, selectedApplication.companyId).slice(0, 1).toUpperCase()}</span><div><strong>{getCompanyName(data, selectedApplication.companyId)}</strong><small>{data.companies.find((item) => item.id === selectedApplication.companyId)?.industry || 'Company profile'}</small></div></div>
            <div className="application-contact-list">{data.contacts.filter((contact) => contact.companyId === selectedApplication.companyId).map((contact) =>
              <div key={contact.id}><span>{contact.name}</span><small>{contact.jobTitle || 'Contact'}{contact.email ? ` · ${contact.email}` : ''}</small></div>
            )}{!data.contacts.some((contact) => contact.companyId === selectedApplication.companyId) && <p className="application-detail-muted">No contacts linked to this company yet.</p>}</div>
          </section>
          <section className="application-detail-section">
            <h3><CalendarDays size={15} /> Interview timeline</h3>
            <div className="application-timeline">{interviewsFor(selectedApplication.id).map((event) =>
              <article key={event.id}><span className="application-timeline-dot" /><div><strong>{event.title}</strong><small>{formatDate(event.startsAt, 'EEE, MMM d · h:mm a')} · {event.location || event.eventType}</small>{event.notes && <p>{event.notes}</p>}</div></article>
            )}{!interviewsFor(selectedApplication.id).length && <p className="application-detail-muted">No interview or assessment rounds scheduled.</p>}</div>
          </section>
          <section className="application-detail-section">
            <h3><FileText size={15} /> Vault documents</h3>
            {selectedApplication.resumeReference && <p className="application-resume-reference">Submitted resume: {selectedApplication.resumeReference}</p>}
            <ApplicationDocumentsTab applicationId={selectedApplication.id} jobTitle={selectedApplication.jobTitle} resumeReference={selectedApplication.resumeReference} />
          </section>
          <section className="application-detail-section">
            <h3><ArrowUp size={15} /> Notes & follow-ups</h3>
            {selectedApplication.nextAction && <div className="application-next-action"><strong>{selectedApplication.nextAction}</strong>{selectedApplication.nextFollowUpAt && <small>Follow up {formatDate(selectedApplication.nextFollowUpAt, 'MMM d, yyyy')}</small>}</div>}
            {selectedApplication.notes && <p className="application-role-description">{selectedApplication.notes}</p>}
            {selectedApplication.prepNotes && <p className="application-role-description">{selectedApplication.prepNotes}</p>}
            <div className="application-followup-list">{data.tasks.filter((task) => task.applicationId === selectedApplication.id).map((task) =>
              <div key={task.id}><span className={task.done ? 'application-task-done' : ''}>{task.title}</span><small>{task.done ? 'Completed' : `Due ${formatDate(task.dueAt, 'MMM d, yyyy')}`}</small></div>
            )}{!data.tasks.some((task) => task.applicationId === selectedApplication.id) && <p className="application-detail-muted">No follow-up tasks linked.</p>}</div>
          </section>
        </div>
      </aside>
    </div>}
    {editingId && <RecordDialog type="application" recordId={editingId} onClose={() => setEditingId(null)} />}
    {!data.applications.length && <span className="application-list-hint"><ArrowDown size={13} /> Get started by adding your first opportunity.</span>}
  </section>
}
