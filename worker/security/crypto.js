export const SESSION_COOKIE_NAME = 'rc_admin_session'

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000
const SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60
const encoder = new TextEncoder()
const decoder = new TextDecoder()

function toBase64Url(bytes) {
  let binary = ''
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(value) {
  const normalized = String(value).replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

function fromBase64(value) {
  const binary = atob(String(value))
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

export function constantTimeEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false
  }
  let mismatch = 0
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i]
  return mismatch === 0
}

export async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(value ?? '')))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function hashClientIp(request) {
  const ip = request.headers.get('CF-Connecting-IP') || ''
  return ip ? sha256Hex(ip) : ''
}

async function safeEqualString(left, right) {
  const [leftHash, rightHash] = await Promise.all([sha256Hex(left), sha256Hex(right)])
  return constantTimeEqual(encoder.encode(leftHash), encoder.encode(rightHash))
}

function getSecret(env) {
  const secret = String(env?.SESSION_SECRET || '')
  return secret.length >= 32 ? secret : null
}

function getAdminUsername(env) {
  return String(env?.ADMIN_USERNAME || 'admin')
}

export function isAuthConfigured(env) {
  const hasPassword = env?.ADMIN_PASSWORD_HASH ||
    (env?.LOCAL_DEV === 'true' && env?.ADMIN_PASSWORD)
  return Boolean(hasPassword && getSecret(env))
}

export async function verifyPbkdf2Hash(candidate, storedHash) {
  const parts = String(storedHash || '').split('$')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2-sha256') return false
  const iterations = Number(parts[1])
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 500000) return false

  let salt
  let expected
  try {
    salt = fromBase64(parts[2])
    expected = fromBase64(parts[3])
  } catch {
    return false
  }
  if (salt.length < 16 || expected.length !== 32) return false

  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(candidate ?? '')),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    256
  )
  return constantTimeEqual(new Uint8Array(bits), expected)
}

export async function verifyCredentials(env, username, password) {
  if (!isAuthConfigured(env)) return false
  const userMatches = await safeEqualString(username, getAdminUsername(env))
  const passwordMatches = env.ADMIN_PASSWORD_HASH
    ? await verifyPbkdf2Hash(password, env.ADMIN_PASSWORD_HASH)
    : env.LOCAL_DEV === 'true' && await safeEqualString(password, env.ADMIN_PASSWORD)
  return userMatches && passwordMatches
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)))
}

export async function createSignedToken(env, payload) {
  const secret = getSecret(env)
  if (!secret) throw new Error('A SESSION_SECRET of at least 32 characters is required.')
  const encoded = toBase64Url(encoder.encode(JSON.stringify(payload)))
  return `${encoded}.${toBase64Url(await hmac(secret, encoded))}`
}

export async function verifySignedToken(env, token) {
  const secret = getSecret(env)
  if (!secret || typeof token !== 'string' || token.length > 4096) return null
  const [encoded, signature, extra] = token.split('.')
  if (!encoded || !signature || extra) return null
  try {
    if (!constantTimeEqual(fromBase64Url(signature), await hmac(secret, encoded))) return null
    return JSON.parse(decoder.decode(fromBase64Url(encoded)))
  } catch {
    return null
  }
}

export async function createSessionCookie(env, username, secure = true) {
  const now = Date.now()
  const nonce = crypto.getRandomValues(new Uint8Array(16))
  const token = await createSignedToken(env, {
    sub: String(username),
    iat: now,
    exp: now + SESSION_TTL_MS,
    nonce: toBase64Url(nonce),
  })
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MAX_AGE_SEC}${secure ? '; Secure' : ''}`
}

export function clearSessionCookie(secure = true) {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`
}

export function parseCookies(request) {
  const cookies = Object.create(null)
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const index = part.indexOf('=')
    if (index > 0) cookies[part.slice(0, index).trim()] = part.slice(index + 1).trim()
  }
  return cookies
}

export async function getSession(request, env) {
  const payload = await verifySignedToken(env, parseCookies(request)[SESSION_COOKIE_NAME])
  if (
    !payload ||
    typeof payload.sub !== 'string' ||
    typeof payload.exp !== 'number' ||
    Date.now() >= payload.exp
  ) {
    return null
  }
  return (await safeEqualString(payload.sub, getAdminUsername(env)))
    ? { username: payload.sub, exp: payload.exp }
    : null
}
