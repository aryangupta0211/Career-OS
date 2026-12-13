import { z } from 'zod'
import { dateTime, dateTimeString, fromEnum, nullable, optionalDateTime, text, url } from '../data/shared.validation.js'

export const eventSchema = z.object({
  title: text.trim().min(1).max(200),
  eventType: z.enum(['Interview', 'Assessment', 'Networking', 'Other']),
  companyId: text,
  startsAt: optionalDateTime.refine((value) => Boolean(value), 'Event start is required.'),
  location: text,
  endsAt: optionalDateTime,
  meetingUrl: url,
  notes: text,
  contactId: text,
  applicationId: text,
}).strict()

export type EventInput = z.infer<typeof eventSchema>

function toEventType(value: string) {
  return value.toUpperCase() as 'INTERVIEW' | 'ASSESSMENT' | 'NETWORKING' | 'OTHER'
}

export function eventDto(record: {
  id: string; title: string; eventType: string; companyId: string | null; startsAt: Date
  location: string | null; endsAt: Date | null; meetingUrl: string | null; notes: string | null
  contactId: string | null; applicationId: string | null
}) {
  return {
    id: record.id, title: record.title, eventType: fromEnum(record.eventType),
    companyId: record.companyId ?? '', startsAt: dateTimeString(record.startsAt),
    location: record.location ?? '', endsAt: dateTimeString(record.endsAt),
    meetingUrl: record.meetingUrl ?? '', notes: record.notes ?? '',
    contactId: record.contactId ?? '', applicationId: record.applicationId ?? '',
  }
}

export function eventData(data: EventInput) {
  return {
    title: data.title, eventType: toEventType(data.eventType), companyId: nullable(data.companyId),
    startsAt: dateTime(data.startsAt)!, endsAt: dateTime(data.endsAt),
    location: nullable(data.location), meetingUrl: nullable(data.meetingUrl), notes: nullable(data.notes),
    contactId: nullable(data.contactId), applicationId: nullable(data.applicationId),
  }
}
