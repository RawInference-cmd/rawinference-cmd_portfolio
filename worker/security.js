export const ALLOWED_SYNC_HOSTS = {
  credly: ['credly.com', 'www.credly.com'],
  gcp: ['cloudskillsboost.google', 'www.cloudskillsboost.google', 'skills.google'],
  gdev: ['g.dev', 'developers.google.com', 'me.developers.google.com'],
  linkedin: ['linkedin.com', 'www.linkedin.com'],
}

export const UPLOAD_FILENAME_REGEX = /^[a-f0-9-]+\.(png|jpg|jpeg|webp|gif|pdf)$/i

export const BASE_SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

export function sanitizeHttpUrl(
  raw,
  { allowRelative = false, allowMailto = false, allowHash = false } = {}
) {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''

  if (allowHash && trimmed.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]*$/.test(trimmed) ? trimmed : ''
  }

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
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
    return ''
  } catch {
    return ''
  }
}

export function clampString(value, maxLen = 500) {
  return String(value ?? '').trim().slice(0, maxLen)
}

export function sanitizeStringArray(arr, maxItems = 30, maxLen = 300) {
  if (!Array.isArray(arr)) return []
  return arr
    .slice(0, maxItems)
    .map((item) => clampString(item, maxLen))
    .filter(Boolean)
}

function isIpLiteral(hostname) {
  const clean = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) return true
  if (clean.includes(':')) return true
  return false
}

function isHostAllowed(hostname, allowedHosts) {
  const lower = hostname.toLowerCase()
  return allowedHosts.some((allowed) => lower === allowed || lower.endsWith(`.${allowed}`))
}

export function validateSyncUrl(rawUrl, platform) {
  const allowedHosts = ALLOWED_SYNC_HOSTS[platform]
  if (!allowedHosts) {
    throw new Error(`Unsupported sync platform: ${platform}`)
  }

  let parsed
  try {
    parsed = new URL(String(rawUrl || '').trim())
  } catch {
    throw new Error('Invalid URL format.')
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only https:// URLs are allowed for profile sync.')
  }

  if (parsed.username || parsed.password) {
    throw new Error('Credentials in sync URLs are not permitted.')
  }

  const host = parsed.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.localhost') ||
    isIpLiteral(host)
  ) {
    throw new Error('Local or IP-literal URLs are blocked for profile sync.')
  }

  if (!isHostAllowed(host, allowedHosts)) {
    throw new Error(`Host "${parsed.hostname}" is not allowed for platform "${platform}".`)
  }

  return parsed.toString()
}

export async function readBodyWithLimit(response, maxBytes = 1024 * 1024) {
  const contentLength = Number(response.headers.get('content-length') || 0)
  if (contentLength > maxBytes) {
    throw new Error(`Upstream response exceeded max allowed size (${maxBytes} bytes).`)
  }

  if (!response.body) {
    return ''
  }

  const reader = response.body.getReader()
  const chunks = []
  let total = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      throw new Error(`Upstream response exceeded max allowed size (${maxBytes} bytes).`)
    }
    chunks.push(value)
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged)
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryableFetchError(err) {
  if (!err) return false
  if (err.name === 'AbortError' || err.name === 'TimeoutError' || err.name === 'TypeError') {
    return true
  }
  return false
}

async function safeFetchOnce(
  rawUrl,
  platform,
  { method, headers, timeoutMs, maxBytes, maxRedirects }
) {
  let currentUrl = validateSyncUrl(rawUrl, platform)
  let redirectsLeft = maxRedirects

  while (true) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(currentUrl, {
        method,
        headers,
        redirect: 'manual',
        signal: controller.signal,
      })

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location')
        if (!location || redirectsLeft <= 0) {
          throw new Error(`Blocked redirect (HTTP ${res.status}).`)
        }
        const nextUrl = new URL(location, currentUrl).toString()
        currentUrl = validateSyncUrl(nextUrl, platform)
        redirectsLeft -= 1
        continue
      }

      if (method === 'HEAD') {
        return { status: res.status, ok: res.ok, text: '', url: currentUrl }
      }

      const text = await readBodyWithLimit(res, maxBytes)
      return { status: res.status, ok: res.ok, text, body: text, url: currentUrl }
    } finally {
      clearTimeout(timer)
    }
  }
}

export async function safeFetch(
  rawUrl,
  platform,
  {
    method = 'GET',
    headers = {},
    timeoutMs = 30000,
    maxBytes = 2 * 1024 * 1024,
    maxRedirects = 2,
    retries = 1,
  } = {}
) {
  const maxAttempts = Math.max(1, 1 + Math.max(0, Number(retries) || 0))
  let lastResult = null

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await safeFetchOnce(rawUrl, platform, {
        method,
        headers,
        timeoutMs,
        maxBytes,
        maxRedirects,
      })
      if (result.status >= 500 && attempt < maxAttempts) {
        lastResult = result
        await sleep(600 * attempt)
        continue
      }
      return result
    } catch (err) {
      if (attempt < maxAttempts && isRetryableFetchError(err)) {
        await sleep(600 * attempt)
        continue
      }
      throw err
    }
  }

  return lastResult
}

export function detectMagicType(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || [])
  if (bytes.byteLength < 12) return null

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' }
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' }
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: 'image/gif', ext: '.gif' }
  }

  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: '.webp' }
  }

  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { mime: 'application/pdf', ext: '.pdf' }
  }

  return null
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  })
}

export function errorResponse(message, status = 400, extraHeaders = {}) {
  return jsonResponse({ error: String(message || 'Request failed.') }, status, extraHeaders)
}

export function requireSameOrigin(request) {
  const method = request.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return null
  }

  const reqUrl = new URL(request.url)
  const expectedHost = reqUrl.host
  const origin = request.headers.get('origin')
  const referer = request.headers.get('referer')

  const isDevLocal = (val) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(val)

  const matchesHost = (val) => {
    try {
      return new URL(val).host === expectedHost
    } catch {
      return false
    }
  }

  if (origin && !matchesHost(origin)) {
    if (!isDevLocal(expectedHost.includes('localhost') || expectedHost.includes('127.0.0.1') ? origin : '')) {
      return errorResponse('Cross-origin request blocked.', 403)
    }
  } else if (!origin && referer && !matchesHost(referer)) {
    if (!isDevLocal(expectedHost.includes('localhost') || expectedHost.includes('127.0.0.1') ? referer : '')) {
      return errorResponse('Cross-origin request blocked.', 403)
    }
  }

  return null
}
