import { z } from 'zod'
import { nullable, text, url } from '../data/shared.validation.js'

export const companySchema = z.object({
  name: text.trim().min(1).max(200),
  industry: text,
  location: text,
  website: url,
  size: text,
  tags: text,
  careersUrl: url,
  linkedinUrl: url,
  notes: text,
}).strict()

export type CompanyInput = z.infer<typeof companySchema>

export function companyDto(record: {
  id: string; name: string; industry: string | null; location: string | null; website: string | null
  size: string | null; tags: string[]; careersUrl: string | null; linkedinUrl: string | null
  notes: string | null; createdAt: Date
}) {
  return {
    id: record.id, name: record.name, industry: record.industry ?? '', location: record.location ?? '',
    website: record.website ?? '', size: record.size ?? '', tags: record.tags,
    careersUrl: record.careersUrl ?? '', linkedinUrl: record.linkedinUrl ?? '',
    notes: record.notes ?? '', createdAt: record.createdAt.toISOString(),
  }
}

export function companyData(data: CompanyInput) {
  return {
    name: data.name, industry: nullable(data.industry), location: nullable(data.location),
    website: nullable(data.website), size: nullable(data.size),
    tags: data.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    careersUrl: nullable(data.careersUrl), linkedinUrl: nullable(data.linkedinUrl), notes: nullable(data.notes),
  }
}
