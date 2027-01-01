import { jsonResponse } from '../security.js'

export async function handleHealth(request, env) {
  const url = new URL(request.url)
  if (url.pathname.replace(/\/+$/, '') !== '/api/health' || request.method !== 'GET') return null

  try {
    await env.DB.prepare('SELECT 1').first()
    return jsonResponse({
      status: 'ok',
      db: 'ok',
      version: env.VERSION || 'unknown',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Health database check failed:', error?.message || error)
    return jsonResponse({
      status: 'degraded',
      db: 'error',
      version: env.VERSION || 'unknown',
      timestamp: new Date().toISOString(),
    }, 503)
  }
}
