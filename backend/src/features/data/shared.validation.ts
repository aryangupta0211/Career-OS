import { z } from 'zod'

export const text = z.string().max(20_000)

export const optionalDate = text.refine((value) => {
  if (!value) return true
  const parsed = new Date(`${value}T12:00:00.000Z`)
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}, 'Expected a valid date in YYYY-MM-DD format.')

export const optionalDateTime = text.refine(
  (value) => !value || z.iso.datetime({ offset: true }).safeParse(value).success,
  'Expected a valid ISO date and time.',
)

export const optionalEmail = text.refine(
  (value) => !value || z.email().safeParse(value).success,
  'Expected a valid email address.',
)

export const url = text.refine((value) => {
  if (!value) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}, 'Expected an http or https URL.')

export function nullable(value: string) {
  return value.trim() ? value.trim() : null
}

export function dateOnly(value: string) {
  if (!value) return null
  const parsed = new Date(`${value}T12:00:00.000Z`)
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value ? null : parsed
}

export function dateTime(value: string) {
  return value ? new Date(value) : null
}

export function dateString(value: Date | null) {
  return value?.toISOString().slice(0, 10) ?? ''
}

export function dateTimeString(value: Date | null) {
  return value?.toISOString() ?? ''
}

export function fromEnum(value: string) {
  return value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}
