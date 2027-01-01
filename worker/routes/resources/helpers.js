import { slugify } from '../../db/client.js'

export function makeId(prefix, seed) {
  return slugify(seed) || `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export async function readJsonBody(request, maxBytes = 200 * 1024) {
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > maxBytes) throw new Error('Request payload too large.')
  const text = await request.text()
  if (text.length > maxBytes) throw new Error('Request payload too large.')
  if (!text.trim()) return {}
  return JSON.parse(text)
}

export function parsePositiveId(raw) {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}
