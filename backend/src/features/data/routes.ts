import { Router } from 'express'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { getPrismaClient } from '../../core/database/client.js'
import { requireAuth } from '../../core/security/middleware.js'
import { companyData, companyDto, companySchema, type CompanyInput } from '../companies/company.schema.js'
import { applicationData, applicationDto, applicationSchema, type ApplicationInput } from '../applications/application.schema.js'
import { contactData, contactDto, contactSchema, type ContactInput } from '../contacts/contact.schema.js'
import { taskData, taskDto, taskSchema, type TaskInput } from '../tasks/task.schema.js'
import { eventData, eventDto, eventSchema, type EventInput } from '../calendar/event.schema.js'

const schemas = {
  company: companySchema,
  application: applicationSchema,
  contact: contactSchema,
  task: taskSchema,
  event: eventSchema,
}

type RecordKind = keyof typeof schemas
type Transaction = Prisma.TransactionClient
type ParsedRecord =
  | { kind: 'company'; data: CompanyInput }
  | { kind: 'application'; data: ApplicationInput }
  | { kind: 'contact'; data: ContactInput }
  | { kind: 'task'; data: TaskInput }
  | { kind: 'event'; data: EventInput }

class NotFoundError extends Error {}
class InvalidRelationError extends Error {}

async function assertOwnedRelations(
  transaction: Transaction,
  userId: string,
  relationIds: { companyId?: string; contactId?: string; applicationId?: string },
) {
  if (relationIds.companyId && !await transaction.company.findFirst({ where: { id: relationIds.companyId, userId }, select: { id: true } })) throw new InvalidRelationError()
  if (relationIds.contactId && !await transaction.contact.findFirst({ where: { id: relationIds.contactId, userId }, select: { id: true } })) throw new InvalidRelationError()
  if (relationIds.applicationId && !await transaction.jobApplication.findFirst({ where: { id: relationIds.applicationId, userId }, select: { id: true } })) throw new InvalidRelationError()
}

function parseRecord(kind: RecordKind, input: unknown):
  | { success: true; record: ParsedRecord }
  | { success: false; error: z.ZodError } {
  switch (kind) {
    case 'company': {
      const result = schemas.company.safeParse(input)
      return result.success ? { success: true, record: { kind, data: result.data } } : result
    }
    case 'application': {
      const result = schemas.application.safeParse(input)
      return result.success ? { success: true, record: { kind, data: result.data } } : result
    }
    case 'contact': {
      const result = schemas.contact.safeParse(input)
      return result.success ? { success: true, record: { kind, data: result.data } } : result
    }
    case 'task': {
      const result = schemas.task.safeParse(input)
      return result.success ? { success: true, record: { kind, data: result.data } } : result
    }
    case 'event': {
      const result = schemas.event.safeParse(input)
      return result.success ? { success: true, record: { kind, data: result.data } } : result
    }
  }
}

function relationIds(record: ParsedRecord) {
  switch (record.kind) {
    case 'company': return {}
    case 'application': return { companyId: record.data.companyId }
    case 'contact': return { companyId: record.data.companyId }
    case 'task': return { companyId: record.data.companyId, contactId: record.data.contactId, applicationId: record.data.applicationId }
    case 'event': return { companyId: record.data.companyId, contactId: record.data.contactId, applicationId: record.data.applicationId }
  }
}

export const dataRouter = Router()
dataRouter.use(requireAuth)

dataRouter.get('/', async (request, response) => {
  const userId = request.auth?.userId
  if (!userId) {
    response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'A valid account is required.' } })
    return
  }
  const prisma = getPrismaClient()
  const [companies, applications, contacts, tasks, events, activities] = await Promise.all([
    prisma.company.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.jobApplication.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.contact.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.task.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.event.findMany({ where: { userId }, orderBy: { startsAt: 'asc' } }),
    prisma.activity.findMany({ where: { userId }, orderBy: { occurredAt: 'desc' } }),
  ])
  response.json({
    companies: companies.map(companyDto),
    applications: applications.map(applicationDto),
    contacts: contacts.map(contactDto),
    tasks: tasks.map(taskDto),
    events: events.map(eventDto),
    activities: activities.map((item) => ({
      id: item.id, type: item.type, description: item.description,
      occurredAt: item.occurredAt.toISOString(), companyId: item.companyId ?? '',
      contactId: item.contactId ?? '', applicationId: item.applicationId ?? '',
    })),
  })
})

dataRouter.post('/:kind', async (request, response) => {
  const userId = request.auth?.userId
  const kindResult = z.enum(['company', 'application', 'contact', 'task', 'event']).safeParse(request.params.kind)
  if (!userId) {
    response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'A valid account is required.' } })
    return
  }
  if (!kindResult.success) {
    response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record type not found.' } })
    return
  }
  const kind = kindResult.data
  const parsed = parseRecord(kind, request.body)
  if (!parsed.success) {
    response.status(400).json({ error: { code: 'INVALID_RECORD', message: 'The record data is invalid.', issues: parsed.error.issues } })
    return
  }
  const prisma = getPrismaClient()
  try {
    const record = await prisma.$transaction(async (transaction) => {
      const { record } = parsed
      await assertOwnedRelations(transaction, userId, relationIds(record))
      switch (record.kind) {
        case 'company': return transaction.company.create({ data: { ...companyData(record.data), userId } })
        case 'application': return transaction.jobApplication.create({ data: { ...applicationData(record.data), userId } })
        case 'contact': return transaction.contact.create({ data: { ...contactData(record.data), userId } })
        case 'task': return transaction.task.create({ data: { ...taskData(record.data), status: record.data.done ? 'COMPLETED' : 'TODO', userId } })
        case 'event': return transaction.event.create({ data: { ...eventData(record.data), userId } })
      }
    })
    response.status(201).json({ id: record.id })
  } catch (error) {
    if (error instanceof InvalidRelationError) {
      response.status(404).json({ error: { code: 'RELATED_RECORD_NOT_FOUND', message: 'A related record was not found.' } })
      return
    }
    throw error
  }
})

dataRouter.patch('/:kind/:id', async (request, response) => {
  const userId = request.auth?.userId
  const kindResult = z.enum(['company', 'application', 'contact', 'task', 'event']).safeParse(request.params.kind)
  if (!userId) {
    response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'A valid account is required.' } })
    return
  }
  if (!kindResult.success) {
    response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record type not found.' } })
    return
  }
  const kind = kindResult.data
  const parsed = parseRecord(kind, request.body)
  if (!parsed.success) {
    response.status(400).json({ error: { code: 'INVALID_RECORD', message: 'The record data is invalid.', issues: parsed.error.issues } })
    return
  }
  const prisma = getPrismaClient()
  try {
    await prisma.$transaction(async (transaction) => {
      const { record } = parsed
      await assertOwnedRelations(transaction, userId, relationIds(record))
      const where = { id: request.params.id!, userId }
      let updated: { count: number }
      switch (record.kind) {
        case 'company': updated = await transaction.company.updateMany({ where, data: companyData(record.data) }); break
        case 'application': updated = await transaction.jobApplication.updateMany({ where, data: applicationData(record.data) }); break
        case 'contact': updated = await transaction.contact.updateMany({ where, data: contactData(record.data) }); break
        case 'task': {
          const current = await transaction.task.findFirst({ where, select: { status: true } })
          if (!current) throw new NotFoundError()
          updated = await transaction.task.updateMany({
            where,
            data: { ...taskData(record.data), status: record.data.done === undefined ? current.status : record.data.done ? 'COMPLETED' : 'TODO' },
          })
          break
        }
        case 'event': updated = await transaction.event.updateMany({ where, data: eventData(record.data) }); break
      }
      if (!updated.count) throw new NotFoundError()
    })
    response.status(204).end()
  } catch (error) {
    if (error instanceof InvalidRelationError) {
      response.status(404).json({ error: { code: 'RELATED_RECORD_NOT_FOUND', message: 'A related record was not found.' } })
      return
    }
    if (error instanceof NotFoundError) {
      response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found.' } })
      return
    }
    throw error
  }
})

dataRouter.delete('/:kind/:id', async (request, response) => {
  const userId = request.auth?.userId
  const kindResult = z.enum(['company', 'application', 'contact', 'task', 'event']).safeParse(request.params.kind)
  if (!userId) {
    response.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'A valid account is required.' } })
    return
  }
  if (!kindResult.success) {
    response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record type not found.' } })
    return
  }
  const prisma = getPrismaClient()
  await prisma.$transaction(async (transaction) => {
    const id = request.params.id!
    if (kindResult.data === 'company') {
      await transaction.contact.updateMany({ where: { userId, companyId: id }, data: { companyId: null } })
      await transaction.jobApplication.updateMany({ where: { userId, companyId: id }, data: { companyId: null } })
      await transaction.task.updateMany({ where: { userId, companyId: id }, data: { companyId: null } })
      await transaction.event.updateMany({ where: { userId, companyId: id }, data: { companyId: null } })
      await transaction.activity.updateMany({ where: { userId, companyId: id }, data: { companyId: null } })
    } else if (kindResult.data === 'contact') {
      await transaction.task.updateMany({ where: { userId, contactId: id }, data: { contactId: null } })
      await transaction.event.updateMany({ where: { userId, contactId: id }, data: { contactId: null } })
      await transaction.activity.updateMany({ where: { userId, contactId: id }, data: { contactId: null } })
    } else if (kindResult.data === 'application') {
      await transaction.task.updateMany({ where: { userId, applicationId: id }, data: { applicationId: null } })
      await transaction.event.updateMany({ where: { userId, applicationId: id }, data: { applicationId: null } })
      await transaction.activity.updateMany({ where: { userId, applicationId: id }, data: { applicationId: null } })
    }
    let deleted: { count: number }
    switch (kindResult.data) {
      case 'company': deleted = await transaction.company.deleteMany({ where: { id, userId } }); break
      case 'application': deleted = await transaction.jobApplication.deleteMany({ where: { id, userId } }); break
      case 'contact': deleted = await transaction.contact.deleteMany({ where: { id, userId } }); break
      case 'task': deleted = await transaction.task.deleteMany({ where: { id, userId } }); break
      case 'event': deleted = await transaction.event.deleteMany({ where: { id, userId } }); break
    }
    if (!deleted.count) throw new NotFoundError()
  }).catch((error: unknown) => {
    if (error instanceof NotFoundError) {
      response.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found.' } })
      return
    }
    throw error
  })
  if (!response.headersSent) response.status(204).end()
})
