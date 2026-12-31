export const SESSION_COOKIE_NAME = 'rc_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function toBase64Url(bytes) {
  let binary = ''
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  for (let i = 0; i < arr.byteLength; i += 1) {
    binary += String.fromCharCode(arr[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(str) {
  const padded = String(str || '').replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + '='.repeat(padLen))
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

function fromBase64(str) {
  const binary = atob(String(str || ''))
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

function constantTimeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) return false
  if (a.byteLength !== b.byteLength) return false
  let diff = 0
  for (let i = 0; i < a.byteLength; i += 1) {
    diff |= a[i] ^ b[i]
  }
  return diff === 0
}

async function sha256Bytes(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(value ?? '')))
  return new Uint8Array(digest)
}

async function safeEqualString(a, b) {
  const [hashA, hashB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)])
  return constantTimeEqualBytes(hashA, hashB)
}

function getAdminUsername(env) {
  return String(env?.ADMIN_USERNAME || 'admin')
}

function getSessionSecret(env) {
  const secret = String(env?.SESSION_SECRET || '')
  if (secret.length < 16) return null
  return secret
}

export function isAuthConfigured(env) {
  const hasPassword = Boolean(env?.ADMIN_PASSWORD_HASH || env?.ADMIN_PASSWORD)
  const hasSecret = Boolean(getSessionSecret(env))
  return hasPassword && hasSecret
}

async function verifyPbkdf2Hash(candidate, storedHash) {
  const parts = String(storedHash || '').split('$')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2-sha256') return false

  const iterations = Number(parts[1])
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 500000) {
    return false
  }

  let salt
  let expected
  try {
    salt = fromBase64(parts[2])
    expected = fromBase64(parts[3])
  } catch {
    return false
  }

  if (salt.byteLength < 8 || expected.byteLength < 16) return false

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(candidate ?? '')),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  )

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt,
      iterations,
    },
    keyMaterial,
    expected.byteLength * 8
  )

  return constantTimeEqualBytes(new Uint8Array(derivedBits), expected)
}

export async function verifyCredentials(env, username, password) {
  if (!isAuthConfigured(env)) return false

  const expectedUser = getAdminUsername(env)
  const candidatePass = typeof password === 'string' ? password : ''
  const userMatch = await safeEqualString(username, expectedUser)

  let passMatch = false
  if (env?.ADMIN_PASSWORD_HASH) {
    passMatch = await verifyPbkdf2Hash(candidatePass, env.ADMIN_PASSWORD_HASH)
  } else if (env?.ADMIN_PASSWORD) {
    passMatch = await safeEqualString(candidatePass, env.ADMIN_PASSWORD)
  }

  return userMatch && passMatch
}

async function signHmac(secret, payloadB64) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64))
  return new Uint8Array(sig)
}

export async function createSessionCookie(env, username, isHttps = true) {
  const secret = getSessionSecret(env)
  if (!secret) {
    throw new Error('SESSION_SECRET (>= 16 chars) is not configured.')
  }

  const nonceBytes = new Uint8Array(8)
  crypto.getRandomValues(nonceBytes)

  const payload = {
    sub: String(username),
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: toBase64Url(nonceBytes),
  }
  const payloadB64 = toBase64Url(encoder.encode(JSON.stringify(payload)))
  const sigBytes = await signHmac(secret, payloadB64)
  const token = `${payloadB64}.${toBase64Url(sigBytes)}`

  const secureAttr = isHttps ? '; Secure' : ''
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SEC}${secureAttr}`
}

export function clearSessionCookie(isHttps = true) {
  const secureAttr = isHttps ? '; Secure' : ''
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureAttr}`
}

export function parseCookies(request) {
  const header = request.headers.get('cookie') || ''
  const out = {}
  if (!header) return out
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    if (key) out[key] = val
  }
  return out
}

export async function getSession(request, env) {
  const secret = getSessionSecret(env)
  if (!secret) return null

  const cookies = parseCookies(request)
  const token = cookies[SESSION_COOKIE_NAME]
  if (!token || !token.includes('.')) return null

  const [payloadB64, sigB64] = token.split('.')
  if (!payloadB64 || !sigB64) return null

  let providedSig
  try {
    providedSig = fromBase64Url(sigB64)
  } catch {
    return null
  }

  const expectedSig = await signHmac(secret, payloadB64)
  if (!constantTimeEqualBytes(providedSig, expectedSig)) return null

  try {
    const payload = JSON.parse(decoder.decode(fromBase64Url(payloadB64)))
    if (typeof payload?.exp !== 'number' || Date.now() > payload.exp) return null
    if (typeof payload?.sub !== 'string') return null
    const userOk = await safeEqualString(payload.sub, getAdminUsername(env))
    if (!userOk) return null
    return { username: payload.sub, exp: payload.exp }
  } catch {
    return null
  }
}
