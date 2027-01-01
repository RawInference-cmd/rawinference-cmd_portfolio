import { verifySignedToken, createSignedToken, hashClientIp } from './crypto.js'
import { clearRateLimit, consumeRateLimit } from '../db/client.js'

export const BASE_SECURITY_HEADERS = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https:; frame-src https://challenges.cloudflare.com; connect-src 'self' https: https://challenges.cloudflare.com; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
})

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

export function withSecurityHeaders(response) {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(BASE_SECURITY_HEADERS)) {
    headers.set(name, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

function isLocalDev(env, url) {
  return env?.LOCAL_DEV === 'true' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
}

export function isSecureRequest(request) {
  return new URL(request.url).protocol === 'https:'
}

export function isAllowedTransport(request, env) {
  const url = new URL(request.url)
  return url.protocol === 'https:' || isLocalDev(env, url)
}

export function requireSameOrigin(request, env) {
  const method = request.method.toUpperCase()
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return null
  const requestUrl = new URL(request.url)
  const local = isLocalDev(env, requestUrl)
  if (requestUrl.protocol !== 'https:' && !local) {
    return errorResponse('HTTPS is required.', 403)
  }

  const origin = request.headers.get('Origin')
  const referer = request.headers.get('Referer')
  if (!origin && !referer) return errorResponse('Origin or Referer header is required.', 403)
  for (const value of [origin, referer].filter(Boolean)) {
    try {
      if (new URL(value).origin !== requestUrl.origin) {
        return errorResponse('Cross-origin request blocked.', 403)
      }
    } catch {
      return errorResponse('Invalid Origin or Referer header.', 403)
    }
  }
  return null
}

export async function createCsrfToken(env) {
  const issuedAt = Date.now()
  return createSignedToken(env, { purpose: 'csrf', iat: issuedAt, exp: issuedAt + 30 * 60 * 1000 })
}

export async function requireCsrfToken(request, env) {
  const token = request.headers.get('X-CSRF-Token')
  const payload = await verifySignedToken(env, token)
  return payload?.purpose === 'csrf' && payload.exp > Date.now()
}

export async function checkRateLimit(db, request, action, limit, windowSeconds) {
  const ipHash = await hashClientIp(request)
  const key = `${action}:${ipHash || 'missing-ip'}`
  return consumeRateLimit(db, key, limit, windowSeconds)
}

export async function clearActionRateLimit(db, request, action) {
  const ipHash = await hashClientIp(request)
  const key = `${action}:${ipHash || 'missing-ip'}`
  await clearRateLimit(db, key)
}
