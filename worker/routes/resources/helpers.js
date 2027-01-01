import { slugify } from '../../db/client.js'
import { sanitizeObject } from '../../security/validators.js'

export function makeId(prefix, seed) {
  return slugify(seed) || `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export async function readJsonBody(request, maxBytes = 200 * 1024, allowedKeys = []) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBytes) throw new Error('Request payload too large.')
  const text = await request.text()
  if (text.length > maxBytes) throw new Error('Request payload too large.')
  if (!text.trim()) return Object.create(null)
  return sanitizeObject(JSON.parse(text), allowedKeys)
}

export function parsePositiveId(raw) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}
