import { Prisma } from '@prisma/client'
import { type ErrorRequestHandler } from 'express'
import { StorageProviderError } from '../../features/vault/storage.js'

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  if (error instanceof StorageProviderError) {
    response.req.log.error({ requestId: response.req.id, code: error.code, err: error.cause }, 'Vault storage operation failed')
    response.status(503).json({ error: { code: error.code, message: error.safeMessage, requestId: response.req.id } })
    return
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2022') {
    response.req.log.error({ prismaCode: error.code }, 'Database schema is missing a field required by this API version')
    response.status(503).json({
      error: {
        code: 'DATABASE_SCHEMA_OUTDATED',
        message: 'Workspace data is temporarily unavailable because the database schema needs an update. Review the pending migrations before trying again.',
      },
    })
    return
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError
    && ['P1001', 'P1002', 'P1008', 'P1017', 'P2024'].includes(error.code)) {
    response.req.log.error({ prismaCode: error.code }, 'Database is temporarily unavailable')
    response.status(503).json({
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Workspace data is temporarily unavailable. Try again shortly.',
      },
    })
    return
  }
  const parserErrorType = typeof error === 'object' && error !== null && 'type' in error
    && typeof error.type === 'string' ? error.type : ''
  if (parserErrorType === 'entity.parse.failed') {
    response.req.log.warn({ parserErrorType }, 'Request body contains invalid JSON')
    response.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
    })
    return
  }
  if (parserErrorType === 'entity.too.large') {
    response.req.log.warn({ parserErrorType }, 'Request body exceeds the allowed size')
    response.status(413).json({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body exceeds the allowed size.' },
    })
    return
  }
  const errorType = error instanceof Error ? error.name : 'UnknownError'
  const errorCode = typeof error === 'object' && error !== null && 'code' in error
    && typeof error.code === 'string' ? error.code : undefined
  response.req.log.error({ errorType, ...(errorCode ? { errorCode } : {}) }, 'Unhandled API request error')
  response.status(500).json({ error: 'An unexpected server error occurred.' })
}
