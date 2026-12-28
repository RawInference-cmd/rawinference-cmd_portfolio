import express from 'express'
import {
  checkLoginRateLimit,
  clearSessionCookie,
  createSessionToken,
  getAdminUsername,
  isAuthConfigured,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  verifyPassword,
  verifySessionToken,
} from '../middleware/auth.js'

const router = express.Router()

router.get('/me', (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE_NAME]
  const session = verifySessionToken(token)
  if (!session) {
    res.status(200).json({ authenticated: false, configured: isAuthConfigured() })
    return
  }
  res.status(200).json({
    authenticated: true,
    configured: isAuthConfigured(),
    user: { username: session.sub },
  })
})

router.post('/login', checkLoginRateLimit, (req, res) => {
  if (!isAuthConfigured()) {
    res.status(503).json({
      error:
        'Admin credentials are not configured. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in your local .env file.',
    })
    return
  }

  const { username, password } = req.body || {}
  const expectedUser = getAdminUsername()

  if (username !== expectedUser || !verifyPassword(password)) {
    res.status(401).json({ error: 'Invalid username or password.' })
    return
  }

  const token = createSessionToken(expectedUser)
  setSessionCookie(res, token)
  res.status(200).json({
    ok: true,
    user: { username: expectedUser },
  })
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.status(200).json({ ok: true })
})

export default router
