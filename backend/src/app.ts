import cors from 'cors'
import express from 'express'
import { pinoHttp } from 'pino-http'
import { config } from './core/config/config.js'
import { getDatabaseStatus } from './core/database/status.js'
import { errorHandler } from './core/errors/errorHandler.js'
import { authRouter } from './core/security/provisionRoute.js'
import { dataRouter } from './features/data/routes.js'
import { profileRouter } from './features/profile/routes.js'
import { vaultRouter } from './features/vault/routes.js'
import { intelligenceRouter } from './features/career-intelligence/routes.js'

export const app = express()

app.disable('x-powered-by')
app.use(cors({ origin: config.WEB_ORIGIN, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], credentials: false }))
export const requestLogRedactions = [
  'req.url',
  'req.headers.authorization',
  'req.headers.cookie',
  'req.query.token',
  'req.query.access_token',
  'req.query.refresh_token',
]
app.use(pinoHttp({
  level: config.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: requestLogRedactions,
}))
app.use(express.json({ limit: '1mb' }))
app.use('/api/auth', authRouter)
app.use('/api/data', dataRouter)
app.use('/api/profile', profileRouter)
app.use('/api/vault', vaultRouter)
app.use('/api/intelligence', intelligenceRouter)

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'careeros-api',
    mode: 'authenticated-api',
    database: getDatabaseStatus(),
  })
})

app.use((_request, response) => {
  response.status(404).json({ error: 'Not found' })
})

app.use(errorHandler)
