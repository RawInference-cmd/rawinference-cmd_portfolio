import { ensureSchema } from './db.js'
import { handleApiRequest } from './routes.js'
import { BASE_SECURITY_HEADERS, errorResponse } from './security.js'

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(BASE_SECURITY_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) {
      try {
        if (!env?.DB) {
          return errorResponse('Database binding (DB) is not configured.', 503)
        }
        await ensureSchema(env.DB)
        const response = await handleApiRequest(request, env)
        return withSecurityHeaders(response)
      } catch (err) {
        console.error('Worker API error:', err?.message || err)
        return errorResponse('Internal server error.', 500)
      }
    }

    if (env?.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request)
      return withSecurityHeaders(assetResponse)
    }

    return errorResponse('Not found.', 404)
  },
}
