import { z } from 'zod'
import { dateOnly, dateString, fromEnum, nullable, optionalDate, text } from '../data/shared.validation.js'

export const taskSchema = z.object({
  title: text.trim().min(1).max(200),
  companyId: text,
  dueAt: optionalDate,
  priority: z.enum(['Low', 'Medium', 'High']),
  done: z.boolean().optional(),
  description: text,
  contactId: text,
  applicationId: text,
  category: text,
}).strict()

export type TaskInput = z.infer<typeof taskSchema>

function toTaskPriority(value: string) {
  return value.toUpperCase() as 'LOW' | 'MEDIUM' | 'HIGH'
}

export function taskDto(record: {
  id: string; title: string; companyId: string | null; dueAt: Date | null; priority: string
  status: string; description: string | null; contactId: string | null
  applicationId: string | null; category: string | null
}) {
  return {
    id: record.id, title: record.title, companyId: record.companyId ?? '',
    dueAt: dateString(record.dueAt), priority: fromEnum(record.priority),
    done: record.status === 'COMPLETED', description: record.description ?? '',
    contactId: record.contactId ?? '', applicationId: record.applicationId ?? '',
    category: record.category ?? '',
  }
}

export function taskData(data: TaskInput) {
  return {
    title: data.title, companyId: nullable(data.companyId), dueAt: dateOnly(data.dueAt),
    priority: toTaskPriority(data.priority), ...(data.done === undefined ? {} : { status: data.done ? 'COMPLETED' as const : 'TODO' as const }),
    description: nullable(data.description), contactId: nullable(data.contactId),
    applicationId: nullable(data.applicationId), category: nullable(data.category),
  }
}
