import { hashClientIp } from './crypto.js'

export async function writeAuditLog(db, request, actor, action, resource) {
  const ipHash = await hashClientIp(request)
  await db.prepare(
    'INSERT INTO audit_logs (actor, action, resource, ip_hash) VALUES (?, ?, ?, ?)'
  ).bind(
    String(actor || 'anonymous').slice(0, 80),
    String(action).slice(0, 80),
    String(resource).slice(0, 160),
    ipHash || null
  ).run()
}

export function auditActionForRequest(pathname, method) {
  if (pathname.startsWith('/api/admin/sync/')) {
    return pathname.endsWith('/run') ? 'sync_run' : 'sync_import'
  }
  if (pathname.startsWith('/api/admin/theme/')) return 'theme_update'
  return `${method.toLowerCase()}_mutation`
}
