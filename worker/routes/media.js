import { UPLOAD_FILENAME_REGEX, detectMagicType, errorResponse, jsonResponse } from '../security.js'

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024

function bytesToBase64(bytes) {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...chunk)
  }
  return btoa(binary)
}

function base64ToBytes(base64) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export async function handleMediaRoutes(request, env) {
  const url = new URL(request.url)
  const pathname = url.pathname.replace(/\/+$/, '') || '/'
  const method = request.method.toUpperCase()
  const db = env.DB
  if (pathname.startsWith('/uploads/') && ['GET', 'HEAD'].includes(method)) {
    const filename = pathname.slice('/uploads/'.length)
    if (!UPLOAD_FILENAME_REGEX.test(filename)) return errorResponse('Invalid filename.', 400)
    const row = await db
      .prepare('SELECT mime, data_base64 FROM uploads WHERE filename = ?')
      .bind(filename)
      .first()
    if (!row) return errorResponse('File not found.', 404)
    const body = method === 'HEAD' ? null : base64ToBytes(row.data_base64)
    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': row.mime,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  }
  if (pathname === '/api/admin/upload' && method === 'POST') {
    const rawMime = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
    const allowedMimes = [
      'image/webp',
    ]
    if (!allowedMimes.includes(rawMime)) {
      return errorResponse('Only WebP image uploads are supported.', 415)
    }

    const arrayBuf = await request.arrayBuffer()
    if (arrayBuf.byteLength === 0) {
      return errorResponse('Uploaded file is empty.', 400)
    }
    if (arrayBuf.byteLength > MAX_UPLOAD_BYTES) {
      return errorResponse('File exceeds the 2 MB Cloudflare D1 upload limit.', 413)
    }

    const bytes = new Uint8Array(arrayBuf)
    const detected = detectMagicType(bytes)
    if (!detected || detected.mime !== rawMime) {
      return errorResponse('File content does not match its declared MIME type.', 415)
    }

    const filename = `${crypto.randomUUID()}${detected.ext}`
    const dataBase64 = bytesToBase64(bytes)

    await db
      .prepare(
        `INSERT INTO uploads (filename, mime, size, data_base64) VALUES (?, ?, ?, ?)`
      )
      .bind(filename, detected.mime, bytes.byteLength, dataBase64)
      .run()

    return jsonResponse(
      {
        ok: true,
        url: `/uploads/${filename}`,
        filename,
        mime: detected.mime,
        size: bytes.byteLength,
      },
      201
    )
  }

  if (pathname === '/api/admin/uploads' && method === 'GET') {
    const rows = await db
      .prepare(
        'SELECT filename, mime, size, created_at FROM uploads ORDER BY created_at DESC'
      )
      .all()
    const items = (rows.results || []).map((r) => ({
      filename: r.filename,
      url: `/uploads/${r.filename}`,
      mime: r.mime,
      size: r.size,
      createdAt: r.created_at,
    }))
    return jsonResponse({ items })
  }

  if (pathname.startsWith('/api/admin/uploads/') && method === 'DELETE') {
    const filename = pathname.slice('/api/admin/uploads/'.length)
    if (!UPLOAD_FILENAME_REGEX.test(filename)) {
      return errorResponse('Invalid filename.', 400)
    }
    const result = await db.prepare('DELETE FROM uploads WHERE filename = ?').bind(filename).run()
    if (!result?.meta?.changes) return errorResponse('File not found.', 404)
    return jsonResponse({ ok: true, filename })
  }
  return null
}
