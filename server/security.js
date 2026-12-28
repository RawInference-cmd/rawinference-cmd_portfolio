import dns from 'node:dns/promises'
import net from 'node:net'

export const ALLOWED_SYNC_HOSTS = {
  credly: ['credly.com', 'www.credly.com'],
  gcp: ['cloudskillsboost.google', 'www.cloudskillsboost.google', 'skills.google'],
  gdev: ['g.dev', 'developers.google.com', 'me.developers.google.com'],
  linkedin: ['linkedin.com', 'www.linkedin.com'],
}

export function sanitizeHttpUrl(raw, { allowRelative = false, allowMailto = false, allowHash = false } = {}) {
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

export function isBlockedIp(ip) {
  if (!ip) return true
  const normalized = ip.toLowerCase()

  // Handle IPv4-mapped IPv6 addresses (::ffff:127.0.0.1)
  if (normalized.startsWith('::ffff:')) {
    const v4 = normalized.slice(7)
    if (net.isIPv4(v4)) return isBlockedIp(v4)
  }

  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number)
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true
    const [a, b] = parts
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true // Link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true // RFC1918
    if (a === 192 && b === 168) return true // RFC1918
    if (a === 100 && b >= 64 && b <= 127) return true // CGNAT
    if (a >= 224) return true // Multicast / reserved
    return false
  }

  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true // Unique-local
    if (normalized.startsWith('fe80:')) return true // Link-local
    if (normalized.startsWith('ff')) return true // Multicast
    return false
  }

  return true
}

function isHostAllowed(hostname, allowedHosts) {
  const lower = hostname.toLowerCase()
  return allowedHosts.some((allowed) => lower === allowed || lower.endsWith(`.${allowed}`))
}

export async function validateSyncUrl(rawUrl, platform) {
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

  if (!isHostAllowed(parsed.hostname, allowedHosts)) {
    throw new Error(`Host "${parsed.hostname}" is not allowed for platform "${platform}".`)
  }

  if (net.isIP(parsed.hostname)) {
    if (isBlockedIp(parsed.hostname)) {
      throw new Error('Private or loopback IP addresses are blocked.')
    }
    return parsed.toString()
  }

  const records = await dns.lookup(parsed.hostname, { all: true, verbatim: true })
  if (!records.length || records.some((r) => isBlockedIp(r.address))) {
    throw new Error('Resolved host points to a blocked or internal IP address.')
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

  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8')
}

const RETRY_BACKOFF_MS = 800

function isRetryableFetchError(err) {
  if (!err) return false
  if (err.name === 'AbortError' || err.name === 'TimeoutError') return true
  if (err.name === 'TypeError') return true // Node fetch network failure
  const code = err.code || err.cause?.code
  if (typeof code === 'string' && /^(ECONNRESET|ETIMEDOUT|EAI_AGAIN|ECONNREFUSED|UND_ERR_)/.test(code)) {
    return true
  }
  return false
}

function formatFetchError(err) {
  if (!err) return new Error('Network request failed.')
  if (err.name === 'AbortError' || err.name === 'TimeoutError') return err
  const causeCode = err.cause?.code
  const causeMsg = err.cause?.message
  if (err.name === 'TypeError' || causeCode) {
    const detail = causeCode
      ? `${causeCode}${causeMsg ? `: ${causeMsg}` : ''}`
      : causeMsg || err.message || 'unknown cause'
    const wrapped = new Error(`Network error (${detail})`, { cause: err })
    wrapped.name = err.name || 'Error'
    return wrapped
  }
  return err
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function safeFetchOnce(rawUrl, platform, { method, headers, timeoutMs, maxBytes, maxRedirects }) {
  let currentUrl = await validateSyncUrl(rawUrl, platform)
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
        currentUrl = await validateSyncUrl(nextUrl, platform)
        redirectsLeft -= 1
        continue
      }

      if (method === 'HEAD') {
        return { status: res.status, ok: res.ok, text: '', url: currentUrl }
      }

      const text = await readBodyWithLimit(res, maxBytes)
      return { status: res.status, ok: res.ok, text, url: currentUrl }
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
    timeoutMs = 35000,
    maxBytes = 1024 * 1024,
    maxRedirects = 2,
    retries = 2,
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
        await sleep(RETRY_BACKOFF_MS * attempt)
        continue
      }
      return result
    } catch (err) {
      if (attempt < maxAttempts && isRetryableFetchError(err)) {
        await sleep(RETRY_BACKOFF_MS * attempt)
        continue
      }
      throw formatFetchError(err)
    }
  }

  return lastResult
}
