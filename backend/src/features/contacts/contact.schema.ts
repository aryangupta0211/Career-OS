import { z } from 'zod'
import { dateOnly, dateString, nullable, optionalDate, optionalEmail, text, url } from '../data/shared.validation.js'

export const contactSchema = z.object({
  name: text.trim().min(1).max(200),
  jobTitle: text,
  companyId: text,
  status: z.enum(['Connected', 'Requested', 'Not connected']),
  lastContactedAt: optionalDate,
  tags: text,
  linkedinUrl: url,
  email: optionalEmail,
  phone: text.max(40),
  connectionRequestedAt: optionalDate,
  connectionAcceptedAt: optionalDate,
  nextFollowUpAt: optionalDate,
  notes: text,
}).strict()

export type ContactInput = z.infer<typeof contactSchema>

function toContactStatus(value: string): 'NOT_CONNECTED' | 'REQUESTED' | 'CONNECTED' {
  if (value === 'Not connected') return 'NOT_CONNECTED'
  return value === 'Connected' ? 'CONNECTED' : 'REQUESTED'
}

function fromContactStatus(value: string) {
  if (value === 'NOT_CONNECTED') return 'Not connected'
  return value === 'CONNECTED' ? 'Connected' : 'Requested'
}

export function contactDto(record: {
  id: string; companyId: string | null; name: string; jobTitle: string | null
  connectionStatus: string; lastContactedAt: Date | null; tags: string[]
  linkedinUrl: string | null; email: string | null; phone: string | null
  connectionRequestedAt: Date | null; connectionAcceptedAt: Date | null
  nextFollowUpAt: Date | null; notes: string | null
}) {
  return {
    id: record.id, companyId: record.companyId ?? '', name: record.name,
    jobTitle: record.jobTitle ?? '', status: fromContactStatus(record.connectionStatus),
    lastContactedAt: dateString(record.lastContactedAt), tags: record.tags,
    linkedinUrl: record.linkedinUrl ?? '', email: record.email ?? '', phone: record.phone ?? '',
    connectionRequestedAt: dateString(record.connectionRequestedAt),
    connectionAcceptedAt: dateString(record.connectionAcceptedAt),
    nextFollowUpAt: dateString(record.nextFollowUpAt), notes: record.notes ?? '',
  }
}

export function contactData(data: ContactInput) {
  return {
    name: data.name, jobTitle: nullable(data.jobTitle), companyId: nullable(data.companyId),
    connectionStatus: toContactStatus(data.status), lastContactedAt: dateOnly(data.lastContactedAt),
    tags: data.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    linkedinUrl: nullable(data.linkedinUrl), email: nullable(data.email), phone: nullable(data.phone),
    connectionRequestedAt: dateOnly(data.connectionRequestedAt),
    connectionAcceptedAt: dateOnly(data.connectionAcceptedAt), nextFollowUpAt: dateOnly(data.nextFollowUpAt),
    notes: nullable(data.notes),
  }
}
