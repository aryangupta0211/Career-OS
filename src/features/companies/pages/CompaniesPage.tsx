import { useMemo, useState, type FormEvent } from 'react'
import { format } from 'date-fns'
import { ArrowUpRight, BriefcaseBusiness, Grid2X2, List, MapPin, Pencil, Plus, Search, X } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { RecordDialog } from '../../../shared/components/RecordDialog'
import { Select } from '../../../shared/components/ui'
import { getCompanyName } from '../../../shared/data/demo'
import { useCareerData } from '../../../app/providers/useCareerData'
import type { AppShellContext, ApplicationStatus, Company } from '../../../shared/types'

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
        <Select
          size="sm"
          aria-label="Filter companies by active applications"
          value={applicationFilter}
          onChange={(event) => setApplicationFilter(event.target.value)}
          containerClassName="min-w-[180px]"
          options={[
            { value: 'Any pipeline', label: 'Any pipeline' },
            { value: 'Has active applications', label: 'Has active applications' },
            { value: 'No active applications', label: 'No active applications' },
          ]}
        />
        <Select
          size="sm"
          aria-label="Filter companies by tag"
          value={tagFilter}
          onChange={(event) => setTagFilter(event.target.value)}
          containerClassName="min-w-[130px]"
          options={[
            { value: 'All tags', label: 'All tags' },
            ...tags.map((tag) => ({ value: tag, label: tag })),
          ]}
        />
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
      {quickAdd.type === 'application' ? <Select label="Stage" value={quickStage} onChange={(event) => setQuickStage(event.target.value as ApplicationStatus)} options={(['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'] as const).map((stage) => ({ value: stage, label: stage === 'Saved' ? 'Wishlist' : stage }))} /> : <label>Role / title<input value={quickRole} onChange={(event) => setQuickRole(event.target.value)} /></label>}
      <div className="dialog-actions"><button type="button" className="button button-secondary" onClick={() => setQuickAdd(null)}>Cancel</button><button type="submit" className="button button-primary">Create</button></div>
    </form></div>}
    {editingId && <RecordDialog type="company" recordId={editingId} onClose={() => setEditingId(null)} />}
  </section>
}
