import { jsonResponse } from '../security.js'

export async function handleAuditLogs(request, env) {
  const url = new URL(request.url)
  if (url.pathname !== '/api/admin/audit-logs' || request.method !== 'GET') return null
  const requestedLimit = Number(url.searchParams.get('limit') || 50)
  const requestedOffset = Number(url.searchParams.get('offset') || 0)
  const limit = Number.isInteger(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 50
  const offset = Number.isInteger(requestedOffset) ? Math.min(1000000, Math.max(0, requestedOffset)) : 0
  const result = await env.DB.prepare(
    'SELECT id, actor, action, resource, ip_hash, created_at FROM audit_logs ORDER BY id DESC LIMIT ? OFFSET ?'
  ).bind(limit, offset).all()
  return jsonResponse({ logs: result.results || [] })
}
