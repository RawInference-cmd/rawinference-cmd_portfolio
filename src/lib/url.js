/**
 * Client-side URL protocol guard preventing javascript:/data:/vbscript: sinks.
 */
export function safeUrl(raw, { allowMailto = false, allowHash = true } = {}) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  if (allowHash && trimmed.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]*$/.test(trimmed) ? trimmed : null
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }

  if (allowMailto && trimmed.toLowerCase().startsWith('mailto:')) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

export function isValidHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(value.trim())
}
