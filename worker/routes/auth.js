import {
  clearRateLimit,
  consumeRateLimit,
} from '../db/client.js'
import {
  clearSessionCookie,
  createSessionCookie,
  getSession,
  isAuthConfigured,
  verifyCredentials,
} from '../auth.js'
import { errorResponse, jsonResponse } from '../security.js'

async function rateKey(request) {
  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip))
  return `login:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`
}

async function readLoginBody(request) {
  const length = Number(request.headers.get('content-length') || 0)
  if (length > 16 * 1024) throw new Error('Login payload too large.')
  const text = await request.text()
  if (text.length > 16 * 1024) throw new Error('Login payload too large.')
  return text ? JSON.parse(text) : {}
}

export async function handleAuthRoutes(request, env, isHttps) {
  const url = new URL(request.url)
  const { pathname } = url
  const method = request.method.toUpperCase()

  if (pathname === '/api/auth/me' && method === 'GET') {
    const session = await getSession(request, env)
    return jsonResponse({
      configured: isAuthConfigured(env),
      authenticated: Boolean(session),
      user: session ? { username: session.username } : null,
    })
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(isHttps) })
  }

  if (pathname !== '/api/auth/login' || method !== 'POST') return null
  if (!isAuthConfigured(env)) {
    return errorResponse('Admin credentials are not configured on Cloudflare Workers yet.', 503)
  }

  const key = await rateKey(request)
  if (!(await consumeRateLimit(env.DB, key, 5, 60))) {
    return errorResponse('Too many login attempts. Please wait 1 minute and try again.', 429)
  }

  let body
  try {
    body = await readLoginBody(request)
  } catch {
    return errorResponse('Invalid JSON body.', 400)
  }

  if (!(await verifyCredentials(env, body.username, body.password))) {
    return errorResponse('Invalid username or password.', 401)
  }

  await clearRateLimit(env.DB, key)
  const username = String(env.ADMIN_USERNAME || 'admin')
  const cookie = await createSessionCookie(env, username, isHttps)
  return jsonResponse({ ok: true, user: { username } }, 200, { 'Set-Cookie': cookie })
}
