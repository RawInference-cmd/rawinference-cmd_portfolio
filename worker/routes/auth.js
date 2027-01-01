import {
  clearSessionCookie,
  createSessionCookie,
  getSession,
  isAuthConfigured,
  verifyCredentials,
} from '../auth.js'
import {
  checkRateLimit,
  clearActionRateLimit,
  createCsrfToken,
  errorResponse,
  jsonResponse,
} from '../security.js'
import { writeAuditLog } from '../security/audit.js'
import { verifyTurnstile } from '../security/turnstile.js'
import { sanitizeObject } from '../security/validators.js'

async function readLoginBody(request) {
  const length = Number(request.headers.get('content-length') || 0)
  if (length > 16 * 1024) throw new Error('Login payload too large.')
  const text = await request.text()
  if (text.length > 16 * 1024) throw new Error('Login payload too large.')
  return text ? sanitizeObject(JSON.parse(text), ['username', 'password', 'turnstileToken', 'cf-turnstile-response']) : {}
}

export async function handleAuthRoutes(request, env, isHttps) {
  const url = new URL(request.url)
  const { pathname } = url
  const method = request.method.toUpperCase()

  if (pathname === '/api/auth/csrf' && method === 'GET') {
    return jsonResponse({ csrfToken: await createCsrfToken(env) })
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const session = await getSession(request, env)
    return jsonResponse({
      configured: isAuthConfigured(env),
      authenticated: Boolean(session),
      user: session ? { username: session.username } : null,
    })
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    if (!(await checkRateLimit(env.DB, request, 'mutation', 120, 60))) {
      return errorResponse('Rate limit exceeded. Please wait and try again.', 429)
    }
    const session = await getSession(request, env)
    await writeAuditLog(env.DB, request, session?.username, 'logout', 'auth')
    return jsonResponse({ ok: true }, 200, { 'Set-Cookie': clearSessionCookie(isHttps) })
  }

  if (pathname !== '/api/auth/login' || method !== 'POST') return null
  if (!isAuthConfigured(env)) {
    return errorResponse('Admin credentials are not configured on Cloudflare Workers yet.', 503)
  }

  if (!(await checkRateLimit(env.DB, request, 'login', 5, 15 * 60))) {
    await writeAuditLog(env.DB, request, 'anonymous', 'auth_lockout', 'login')
    return errorResponse('Too many login attempts. Please wait 15 minutes and try again.', 429)
  }

  let body
  try {
    body = await readLoginBody(request)
  } catch {
    return errorResponse('Invalid JSON body.', 400)
  }

  const token = body.turnstileToken || body['cf-turnstile-response']
  if (!(await verifyTurnstile(request, env, token)) ||
      !(await verifyCredentials(env, body.username, body.password))) {
    await writeAuditLog(env.DB, request, 'anonymous', 'auth_failure', 'login')
    return errorResponse('Invalid username or password.', 401)
  }

  const username = String(env.ADMIN_USERNAME || 'admin')
  await clearActionRateLimit(env.DB, request, 'login')
  const cookie = await createSessionCookie(env, username, isHttps)
  await writeAuditLog(env.DB, request, username, 'auth_success', 'login')
  return jsonResponse({ ok: true, user: { username } }, 200, { 'Set-Cookie': cookie })
}
