import { getSession } from '../auth.js'
import {
  errorResponse,
  requireSameOrigin,
} from '../security.js'
import { handleHealth } from './health.js'
import { handlePublicRoutes } from './public.js'
import { handleAuthRoutes } from './auth.js'
import { handleAdminResourceRoutes, handleAdminRoutes } from './admin.js'
import { handleAuditLogs } from './auditLogs.js'
import { checkSyncRateLimit, handleSyncRoutes } from './sync.js'
import { handleSuggestionRoutes } from './suggestions.js'
import { handleThemeRoutes } from './theme.js'
import { handleMediaRoutes } from './media.js'
import { handleCrudResource } from './resources.js'

export async function handleApiRequest(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const isHttps = url.protocol === 'https:'
  const db = env.DB

  if (pathname.startsWith('/uploads/')) {
    const mediaResponse = await handleMediaRoutes(request, env)
    if (mediaResponse) return mediaResponse
  }

  // Same-origin CSRF guard on mutating /api/* requests
  if (pathname.startsWith('/api/') && method !== 'GET' && method !== 'HEAD') {
    const csrfErr = requireSameOrigin(request)
    if (csrfErr) return csrfErr
  }

  const healthResponse = await handleHealth(request, env)
  if (healthResponse) return healthResponse
  const publicResponse = await handlePublicRoutes(request, env)
  if (publicResponse) return publicResponse
  const authResponse = await handleAuthRoutes(request, env, isHttps)
  if (authResponse) return authResponse

  // ── Require Auth for /api/admin/* ────────────────────────────
  if (!pathname.startsWith('/api/admin')) {
    return errorResponse('API endpoint not found.', 404)
  }

  const session = await getSession(request, env)
  if (!session) {
    return errorResponse('Authentication required.', 401)
  }

  const syncLimitResponse = await checkSyncRateLimit(request, env, session.username)
  if (syncLimitResponse) return syncLimitResponse
  const adminResponse = await handleAdminRoutes(request, env)
  if (adminResponse) return adminResponse
  const adminResourceResponse = await handleAdminResourceRoutes(request, env)
  if (adminResourceResponse) return adminResourceResponse
  const mediaResponse = await handleMediaRoutes(request, env)
  if (mediaResponse) return mediaResponse
  const syncResponse = await handleSyncRoutes(request, env)
  if (syncResponse) return syncResponse
  const suggestionsResponse = await handleSuggestionRoutes(request, env)
  if (suggestionsResponse) return suggestionsResponse
  const auditResponse = await handleAuditLogs(request, env)
  if (auditResponse) return auditResponse
  const themeResponse = await handleThemeRoutes(request, env)
  if (themeResponse) return themeResponse

  // ── Generic CMS Resources ────────────────────────────────────
  const resourceMatch = pathname.match(/^\/api\/admin\/([a-z0-9_-]+)(?:\/([^/]+))?$/)
  if (resourceMatch) {
    const resource = resourceMatch[1]
    const itemId = resourceMatch[2] ? decodeURIComponent(resourceMatch[2]) : null
    const handled = await handleCrudResource(db, resource, itemId, method, request)
    if (handled) return handled
  }

  return errorResponse('Admin endpoint not found.', 404)
}
