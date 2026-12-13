import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { z } from 'zod'

const configDir = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(configDir, '../../../.env') })
dotenv.config({ path: resolve(configDir, '../../../../.env.local') })
dotenv.config({ path: resolve(configDir, '../../../../.env') })

function isPostgreSQLUrl(value: string) {
  try {
    return ['postgres:', 'postgresql:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().url().refine(isPostgreSQLUrl, 'DATABASE_URL must use PostgreSQL').optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  VAULT_STORAGE_BUCKET: z.string().default('careeros-vault'),
  VAULT_MAX_FILE_SIZE_BYTES: z.coerce.number().int().positive().default(20 * 1024 * 1024),
  VAULT_USER_QUOTA_BYTES: z.coerce.number().int().positive().default(100 * 1024 * 1024),
  VAULT_PROJECT_QUOTA_BYTES: z.coerce.number().int().positive().default(1024 * 1024 * 1024),
  VAULT_SIGNED_URL_EXPIRES_IN_SECONDS: z.coerce.number().int().positive().default(300),
}).superRefine((values, context) => {
  if (Boolean(values.SUPABASE_URL) !== Boolean(values.SUPABASE_PUBLISHABLE_KEY)) {
    context.addIssue({ code: 'custom', path: ['SUPABASE_URL'], message: 'SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured together.' })
  }
})

const result = environmentSchema.safeParse(process.env)
if (!result.success) {
  throw new Error(`Invalid API environment configuration: ${result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')}`)
}

export const config = result.data
