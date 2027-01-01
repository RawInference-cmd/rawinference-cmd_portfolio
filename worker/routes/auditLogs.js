import { jsonResponse } from '../security.js'

export async function handleAuditLogs(request, env) {
  const url = new URL(request.url)
  if (url.pathname !== '/api/admin/audit-logs' || request.method !== 'GET') return null
  const result = await env.DB.prepare(
    'SELECT id, actor, action, resource, created_at FROM audit_logs ORDER BY id DESC LIMIT 100'
  ).all()
  return jsonResponse({ logs: result.results || [] })
}
