import { ensureSchema } from './db/client.js'
import { handleApiRequest } from './routes/router.js'
import { getSession } from './auth.js'
import { auditActionForRequest, writeAuditLog } from './security/audit.js'
import { errorResponse, withSecurityHeaders } from './security.js'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    let response
    try {
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) {
        if (!env?.DB) {
          response = errorResponse('Database binding (DB) is not configured.', 503)
        } else {
          await ensureSchema(env.DB)
          response = await handleApiRequest(request, env)
          if (
            response.ok &&
            url.pathname.startsWith('/api/admin/') &&
            ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase())
          ) {
            const session = await getSession(request, env)
            await writeAuditLog(
              env.DB,
              request,
              session?.username,
              auditActionForRequest(url.pathname, request.method),
              url.pathname.slice('/api/admin/'.length)
            )
          }
        }
      } else if (env?.ASSETS) {
        response = await env.ASSETS.fetch(request)
      } else {
        response = errorResponse('Not found.', 404)
      }
    } catch (error) {
      console.error('Worker request failed:', error?.message || error)
      response = errorResponse('Internal server error.', 500)
    }
    return withSecurityHeaders(response)
  },
}
