import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { defineConfig, env } from 'prisma/config'

const prismaDir = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: resolve(prismaDir, '.env') })
dotenv.config({ path: resolve(prismaDir, '../.env.local') })
dotenv.config({ path: resolve(prismaDir, '../.env') })

export default defineConfig({
  schema: '../prisma/schema.prisma',
  migrations: { path: '../prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
})
