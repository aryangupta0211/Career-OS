import { useState, type CSSProperties } from 'react'
import { AlertCircle, Sparkles } from 'lucide-react'
import { Select } from '../../../shared/components/ui'
import { intelligenceApi } from '../../career-intelligence/api/intelligenceApi'
import { vaultApi } from '../api/vaultApi'
import { useAuth } from '../../../app/providers/auth-context'
import { useCareerData } from '../../../app/providers/useCareerData'
import { matchResumeToApplication } from '../../career-intelligence/lib/resume-matcher'
import type { ResumeMatchScore } from '../../career-intelligence/lib/types'

export function ResumeMatcherPanel() {
  const { data } = useCareerData()
  const auth = useAuth()
  const [applicationId, setApplicationId] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [matches, setMatches] = useState<ResumeMatchScore[]>([])
  const [extractedSkills, setExtractedSkills] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    setLoading(true)
    setError('')
    setMatches([])
    setExtractedSkills([])
    try {
      if (jobDescription.trim()) {
        const [extraction, groups] = await Promise.all([
          intelligenceApi.extractJd({ text: jobDescription.trim() }, auth.session?.access_token),
          vaultApi.getResumeGroups(false, auth.session?.access_token),
        ])
        const requiredSkills = extraction.data.requiredSkills.map((skill) => skill.name)
        const preferredSkills = extraction.data.preferredSkills.map((skill) => skill.name)
        setExtractedSkills([...requiredSkills, ...preferredSkills])
        const selectedApplication = data.applications.find((application) => application.id === applicationId)
        const jobTitle = extraction.data.jobTitle?.value || selectedApplication?.jobTitle || 'Target role'
        const results = groups.filter((group) => !group.isArchived).flatMap((group) => group.versions.map((version) =>
          matchResumeToApplication(
            { jobTitle, requiredSkills, preferredSkills, keywords: extraction.data.keywords },
            {
              id: version.id,
              resumeGroupId: group.id,
              versionLabel: `${group.name} (${version.versionLabel})`,
              targetRole: group.targetRole || undefined,
              skills: [...group.skills, ...version.skills],
              description: version.description || group.description || undefined,
            },
          ),
        ))
        if (!results.length) setError('No active resume versions are available in your Vault to compare.')
        setMatches(results.sort((first, second) => second.score - first.score))
      } else if (applicationId) {
        setMatches(await intelligenceApi.getResumeMatches(applicationId, auth.session?.access_token))
      } else {
        setError('Select an application or paste a job description to begin matching.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Resume matching could not be completed.')
    } finally {
      setLoading(false)
    }
  }

  return <section className="resume-matcher-panel">
    <div className="resume-matcher-intro"><span><Sparkles size={18} /></span><div><h2>Resume matcher</h2><p>Compare saved resume versions against an application or pasted job description. Pasted-JD matching uses saved resume skill metadata.</p></div></div>
    <div className="resume-matcher-inputs">
      <Select
        label="Application"
        value={applicationId}
        onChange={(event) => setApplicationId(event.target.value)}
        options={[
          { value: '', label: 'Choose an application' },
          ...data.applications.map((application) => ({ value: application.id, label: application.jobTitle })),
        ]}
      />
      <label>Or paste job description<textarea rows={7} value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the role description and requirements here..." /></label>
      <button className="button button-primary" type="button" onClick={analyze} disabled={loading}>{loading ? 'Analyzing…' : 'Analyze resumes'}</button>
    </div>
    {error && <p className="resume-matcher-error" role="alert"><AlertCircle size={14} />{error}</p>}
    {extractedSkills.length > 0 && <div className="resume-extracted-skills"><strong>Extracted JD skills</strong><div>{extractedSkills.map((skill) => <span key={skill}>{skill}</span>)}</div></div>}
    {matches.length > 0 && <div className="resume-match-results">{matches.map((match) => <article className="resume-match-card" key={match.resumeVersionId}>
      <div className="resume-match-card-header"><div><strong>{match.resumeLabel}</strong><small>{match.targetRole || 'General resume'} · {match.relevanceTier} relevance</small></div><div className="resume-match-score" style={{ '--match-score': `${match.score}%` } as CSSProperties}><span>{match.score}%</span></div></div>
      <p>{match.explanation}</p>
      <div className="resume-match-skills">{match.matchedSkills.map((skill) => <span className="matched" key={`matched-${skill}`}>✓ {skill}</span>)}{[...match.missingRequiredSkills, ...match.missingPreferredSkills].map((skill) => <span className="missing" key={`missing-${skill}`}>+ {skill}</span>)}</div>
      <small>Matched skills are green; missing target skills are highlighted for tailoring.</small>
    </article>)}</div>}
    {!loading && !error && !matches.length && <p className="resume-matcher-empty">Choose a target above to see match scores, skill coverage, and tailoring priorities.</p>}
  </section>
}
