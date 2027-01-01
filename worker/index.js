import { ensureSchema } from './db/client.js'
import { handleApiRequest } from './routes/router.js'
import { getSession } from './auth.js'
import { BASE_SECURITY_HEADERS, errorResponse } from './security.js'

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries(BASE_SECURITY_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value)
  }
  if (!headers.has('Content-Security-Policy')) {
    headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; connect-src 'self' https:"
    )
  }
  if (!headers.has('Strict-Transport-Security')) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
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
        const url = new URL(request.url)
        if (
          url.pathname.startsWith('/api/admin/') &&
          !['GET', 'HEAD', 'OPTIONS'].includes(request.method.toUpperCase()) &&
          response.ok
        ) {
          const session = await getSession(request, env)
          if (session) {
            try {
              await env.DB.prepare(
                'INSERT INTO audit_logs (actor, action, resource) VALUES (?, ?, ?)'
              )
                .bind(
                  session.username,
                  request.method.toUpperCase(),
                  url.pathname.slice('/api/admin/'.length).slice(0, 160)
                )
                .run()
            } catch (auditError) {
              console.error('Audit log write failed:', auditError?.message || auditError)
            }
          }
        }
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
