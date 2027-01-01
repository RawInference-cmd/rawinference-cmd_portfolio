export const ALLOWED_SYNC_HOSTS = Object.freeze({
  credly: ['credly.com', 'www.credly.com'],
  gcp: ['cloudskillsboost.google', 'www.cloudskillsboost.google', 'skills.google'],
  gdev: ['g.dev', 'developers.google.com', 'me.developers.google.com'],
  linkedin: ['linkedin.com', 'www.linkedin.com'],
})

export const UPLOAD_FILENAME_REGEX = /^[a-f0-9-]+\.webp$/i
const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function isSvgPath(pathname) {
  try {
    return decodeURIComponent(pathname).toLowerCase().endsWith('.svg')
  } catch {
    return true
  }
}

export function sanitizeObject(value, allowedKeys = []) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return Object.create(null)
  const allowed = new Set(allowedKeys)
  const clean = Object.create(null)
  for (const [key, item] of Object.entries(value)) {
    if (!BLOCKED_KEYS.has(key) && (!allowedKeys.length || allowed.has(key))) {
      clean[key] = sanitizeJsonValue(item)
    }
  }
  return clean
}

export function sanitizeJsonValue(value) {
  if (Array.isArray(value)) return value.map(sanitizeJsonValue)
  if (value && typeof value === 'object') {
    const clean = Object.create(null)
    for (const [key, item] of Object.entries(value)) {
      if (!BLOCKED_KEYS.has(key)) clean[key] = sanitizeJsonValue(item)
    }
    return clean
  }
  return value
}

export function sanitizeHttpUrl(raw, { allowRelative = false, allowMailto = false, allowHash = false } = {}) {
  if (typeof raw !== 'string') return ''
  const value = raw.trim()
  if (!value) return ''
  if (allowHash && /^#[a-zA-Z0-9_-]*$/.test(value)) return value
  if (allowRelative && /^\/(?:media\/[a-zA-Z0-9_-]+|uploads\/[a-f0-9-]+)\.webp$/i.test(value)) {
    return value
  }
  if (allowMailto && /^mailto:[^<>\s]+$/i.test(value)) return value
  try {
    const parsed = new URL(value)
    if (isSvgPath(parsed.pathname)) return ''
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.toString() : ''
  } catch {
    return ''
  }
}

export function sanitizeMediaUrl(raw) {
  if (typeof raw !== 'string') return ''
  const value = raw.trim()
  if (/^\/media\/[a-zA-Z0-9_-]+\.webp$/i.test(value) || /^\/uploads\/[a-f0-9-]+\.webp$/i.test(value)) {
    return value
  }
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && !isSvgPath(url.pathname)
      ? url.toString()
      : ''
  } catch {
    return ''
  }
}

export function sanitizeMediaList(value) {
  if (!Array.isArray(value)) return []
  return value.slice(0, 30).map((item) => {
    if (typeof item === 'string') return sanitizeMediaUrl(item)
    const clean = sanitizeObject(item, ['url', 'src', 'imageUrl', 'alt', 'caption', 'label'])
    let hasSafeUrl = false
    for (const key of ['url', 'src', 'imageUrl']) {
      if (typeof clean[key] === 'string') {
        clean[key] = sanitizeMediaUrl(clean[key])
        hasSafeUrl = hasSafeUrl || Boolean(clean[key])
      }
    }
    for (const key of ['alt', 'caption', 'label']) {
      if (typeof clean[key] === 'string') clean[key] = clampString(clean[key], 240)
    }
    return hasSafeUrl ? clean : null
  }).filter(Boolean)
}

export function clampString(value, maxLen = 500) {
  return String(value ?? '').trim().slice(0, maxLen)
}

export function sanitizeStringArray(value, maxItems = 30, maxLen = 300) {
  if (!Array.isArray(value)) return []
  return value.slice(0, maxItems).map((item) => clampString(item, maxLen)).filter(Boolean)
}

function isIpLiteral(host) {
  const value = host.toLowerCase().replace(/^\[|\]$/g, '')
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(value) || value.includes(':')
}

export function validateSyncUrl(rawUrl, platform) {
  const allowed = ALLOWED_SYNC_HOSTS[platform]
  if (!allowed) throw new Error(`Unsupported sync platform: ${platform}`)
  let parsed
  try {
    parsed = new URL(String(rawUrl || '').trim())
  } catch {
    throw new Error('Invalid URL format.')
  }
  const hostname = parsed.hostname.toLowerCase()
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
    throw new Error('Only credential-free https:// URLs are allowed.')
  }
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.localhost') ||
    isIpLiteral(hostname)
  ) {
    throw new Error('Local or IP-literal URLs are blocked for profile sync.')
  }
  if (!allowed.includes(hostname)) throw new Error(`Host "${hostname}" is not allowed for ${platform}.`)
  return parsed.toString()
}

export function validateThemeColor(value) {
  return typeof value === 'string' && /^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value.trim())
}

export function detectMagicType(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || [])
  if (bytes.length < 12) return null
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { mime: 'image/webp', ext: '.webp' }
  }
  return null
}
