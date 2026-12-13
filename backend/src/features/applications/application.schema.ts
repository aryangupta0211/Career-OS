import { z } from 'zod'
import { dateOnly, dateString, fromEnum, nullable, optionalDate, text, url } from '../data/shared.validation.js'

export const applicationSchema = z.object({
  jobTitle: text.trim().min(1).max(200),
  companyId: text.min(1),
  status: z.enum(['Saved', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected']),
  appliedAt: optionalDate,
  nextAction: text,
  nextFollowUpAt: optionalDate,
  location: text,
  jobDescription: text,
  prepNotes: text,
  jobUrl: url,
  applicationUrl: url,
  jobType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship', 'Other']),
  workArrangement: z.enum(['On-site', 'Hybrid', 'Remote']),
  resumeReference: text,
  notes: text,
}).strict()

export type ApplicationInput = z.infer<typeof applicationSchema>

function toApplicationStatus(value: string) {
  return value.toUpperCase() as 'SAVED' | 'APPLIED' | 'ASSESSMENT' | 'INTERVIEW' | 'OFFER' | 'REJECTED'
}

function fromApplicationStatus(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase()
}

function toWorkArrangement(value: string) {
  return value.replace('-', '').replace('Onsite', 'ONSITE').toUpperCase() as 'ONSITE' | 'HYBRID' | 'REMOTE'
}

function toJobType(value: string) {
  return value.replace('-', '_').toUpperCase() as 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'OTHER'
}

export function applicationDto(record: {
  id: string; companyId: string | null; jobTitle: string; status: string; appliedAt: Date | null
  nextAction: string | null; nextFollowUpAt: Date | null; location: string | null
  jobDescription: string | null; prepNotes: string | null; jobUrl: string | null
  applicationUrl: string | null; jobType: string | null; workArrangement: string | null
  resumeReference: string | null; notes: string | null
}) {
  return {
    id: record.id, companyId: record.companyId ?? '', jobTitle: record.jobTitle,
    status: fromApplicationStatus(record.status), appliedAt: dateString(record.appliedAt),
    nextAction: record.nextAction ?? '', nextFollowUpAt: dateString(record.nextFollowUpAt),
    location: record.location ?? '', jobDescription: record.jobDescription ?? '',
    prepNotes: record.prepNotes ?? '', jobUrl: record.jobUrl ?? '', applicationUrl: record.applicationUrl ?? '',
    jobType: record.jobType ? fromEnum(record.jobType).replace('Full Time', 'Full-time').replace('Part Time', 'Part-time') : '',
    workArrangement: record.workArrangement ? fromEnum(record.workArrangement).replace('Onsite', 'On-site') : '',
    resumeReference: record.resumeReference ?? '', notes: record.notes ?? '',
  }
}

export function applicationData(data: ApplicationInput) {
  return {
    jobTitle: data.jobTitle, companyId: data.companyId, status: toApplicationStatus(data.status),
    appliedAt: dateOnly(data.appliedAt), nextAction: nullable(data.nextAction),
    nextFollowUpAt: dateOnly(data.nextFollowUpAt), location: nullable(data.location),
    jobDescription: nullable(data.jobDescription), prepNotes: nullable(data.prepNotes),
    jobUrl: nullable(data.jobUrl), applicationUrl: nullable(data.applicationUrl),
    jobType: toJobType(data.jobType), workArrangement: toWorkArrangement(data.workArrangement),
    resumeReference: nullable(data.resumeReference), notes: nullable(data.notes),
  }
}
