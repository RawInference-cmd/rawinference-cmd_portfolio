import { getSession } from '../auth.js'
import {
  checkRateLimit,
  errorResponse,
  isSecureRequest,
  isAllowedTransport,
  requireCsrfToken,
  requireSameOrigin,
} from '../security.js'
import { handleHealth } from './health.js'
import { handlePublicRoutes } from './public.js'
import { handleAuthRoutes } from './auth.js'
import { handleAdminResourceRoutes, handleAdminRoutes } from './admin.js'
import { handleAuditLogs } from './auditLogs.js'
import { handleSyncRoutes } from './sync.js'
import { handleSuggestionRoutes } from './suggestions.js'
import { handleThemeRoutes } from './theme.js'
import { handleMediaRoutes } from './media.js'
import { handleCrudResource } from './resources.js'

export async function handleApiRequest(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const db = env.DB

  if (!isAllowedTransport(request, env)) return errorResponse('HTTPS is required.', 403)

  if (pathname.startsWith('/uploads/')) {
    const mediaResponse = await handleMediaRoutes(request, env)
    if (mediaResponse) return mediaResponse
  }

  if (pathname.startsWith('/api/')) {
    const originError = requireSameOrigin(request, env)
    if (originError) return originError
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !(await requireCsrfToken(request, env))) {
      return errorResponse('A valid X-CSRF-Token header is required.', 403)
    }
  }

  const healthResponse = await handleHealth(request, env)
  if (healthResponse) return healthResponse
  const publicResponse = await handlePublicRoutes(request, env)
  if (publicResponse) return publicResponse
  const authResponse = await handleAuthRoutes(request, env, isSecureRequest(request))
  if (authResponse) return authResponse

  // ── Require Auth for /api/admin/* ────────────────────────────
  if (!pathname.startsWith('/api/admin')) {
    return errorResponse('API endpoint not found.', 404)
  }

  const session = await getSession(request, env)
  if (!session) {
    return errorResponse('Authentication required.', 401)
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const isSync = pathname.startsWith('/api/admin/sync/')
    const allowed = await checkRateLimit(
      db,
      request,
      isSync ? 'sync' : 'mutation',
      isSync ? 10 : 120,
      60
    )
    if (!allowed) return errorResponse('Rate limit exceeded. Please wait and try again.', 429)
  }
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
