import crypto from 'node:crypto'

export const SESSION_COOKIE_NAME = 'admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 // 24 hours
const RATE_WINDOW_MS = 60 * 1000
const RATE_MAX_ATTEMPTS = 5

const loginAttempts = new Map()
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex')

function getSessionSecret() {
  return process.env.SESSION_SECRET || EPHEMERAL_SECRET
}

export function getAdminUsername() {
  return process.env.ADMIN_USERNAME || 'admin'
}

export function verifyPassword(inputPassword) {
  if (typeof inputPassword !== 'string' || !inputPassword) return false

  const storedHash = process.env.ADMIN_PASSWORD_HASH || ''
  if (storedHash.startsWith('scrypt:')) {
    const [, salt, hex] = storedHash.split(':')
    if (!salt || !hex) return false
    const expected = Buffer.from(hex, 'hex')
    const actual = crypto.scryptSync(inputPassword, salt, expected.length)
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual)
  }

  const plainPassword = process.env.ADMIN_PASSWORD || ''
  if (!plainPassword) return false
  const a = Buffer.from(inputPassword)
  const b = Buffer.from(plainPassword)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export function isAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD)
}

function signPayload(payloadB64) {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url')
}

export function createSessionToken(username) {
  const payload = {
    sub: username,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = signPayload(payloadB64)
  return `${payloadB64}.${sig}`
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [payloadB64, sig] = token.split('.')
  if (!payloadB64 || !sig) return null

  const expectedSig = signPayload(payloadB64)
  const sigBuf = Buffer.from(sig)
  const expectedBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expectedBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    if (!payload.exp || Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS,
    path: '/',
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  })
}

export function requireAuth(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE_NAME]
  const session = verifySessionToken(token)
  if (!session) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  req.admin = { username: session.sub }
  next()
}

export function checkLoginRateLimit(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'local'
  const now = Date.now()
  const record = loginAttempts.get(ip)

  if (!record || now - record.windowStart > RATE_WINDOW_MS) {
    loginAttempts.set(ip, { windowStart: now, count: 1 })
    next()
    return
  }

  if (record.count >= RATE_MAX_ATTEMPTS) {
    res.status(429).json({
      error: 'Too many login attempts. Please wait 1 minute and try again.',
    })
    return
  }

  record.count += 1
  loginAttempts.set(ip, record)
  next()
}
