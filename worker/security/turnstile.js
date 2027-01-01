const DEV_TEST_SECRET = '1x0000000000000000000000000000000AA'

function isLocalDev(env, request) {
  const hostname = new URL(request.url).hostname
  return env?.LOCAL_DEV === 'true' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
}

export async function verifyTurnstile(request, env, token) {
  const local = isLocalDev(env, request)
  const secret = env?.TURNSTILE_SECRET_KEY ||
    (local && env?.TURNSTILE_DEV_TEST_KEY === 'true' ? DEV_TEST_SECRET : '')
  if (!secret || typeof token !== 'string' || token.length < 1 || token.length > 2048) {
    return false
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const body = new URLSearchParams({ secret, response: token })
    const ip = request.headers.get('CF-Connecting-IP')
    if (ip) body.set('remoteip', ip)
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      redirect: 'error',
      signal: controller.signal,
    })
    if (!response.ok) return false
    const result = await response.json()
    return result.success === true
  } catch (error) {
    console.error('Turnstile verification failed:', error?.message || error)
    return false
  } finally {
    clearTimeout(timeout)
  }
}
