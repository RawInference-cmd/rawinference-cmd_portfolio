import { validateSyncUrl } from '../security.js'

export async function readBodyWithLimit(response, maxBytes = 2 * 1024 * 1024) {
  maxBytes = Math.min(2 * 1024 * 1024, Math.max(1, Number(maxBytes) || 2 * 1024 * 1024))
  const contentLength = Number(response.headers.get('content-length') || 0)
  if (contentLength > maxBytes) {
    throw new Error(`Upstream response exceeded max allowed size (${maxBytes} bytes).`)
  }

  if (!response.body) {
    return ''
  }

  const reader = response.body.getReader()
  const chunks = []
  let total = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel('Upstream response exceeded byte limit.')
      throw new Error(`Upstream response exceeded max allowed size (${maxBytes} bytes).`)
    }
    chunks.push(value)
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged)
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRetryableFetchError(err) {
  if (!err) return false
  if (err.name === 'AbortError' || err.name === 'TimeoutError' || err.name === 'TypeError') {
    return true
  }
  return false
}

async function safeFetchOnce(
  rawUrl,
  platform,
  { method, headers, timeoutMs, maxBytes }
) {
  const currentUrl = validateSyncUrl(rawUrl, platform)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(currentUrl, {
      method,
      headers,
      redirect: 'error',
      signal: controller.signal,
    })

    if (res.status >= 300 && res.status < 400) {
      throw new Error(`Blocked redirect (HTTP ${res.status}).`)
    }

    if (method === 'HEAD') {
      return { status: res.status, ok: res.ok, text: '', url: currentUrl }
    }

    const text = await readBodyWithLimit(res, maxBytes)
    return { status: res.status, ok: res.ok, text, body: text, url: currentUrl }
  } finally {
    clearTimeout(timer)
  }
}

export async function safeFetch(
  rawUrl,
  platform,
  {
    method = 'GET',
    headers = {},
    timeoutMs = 8000,
    maxBytes = 2 * 1024 * 1024,
    retries = 1,
  } = {}
) {
  timeoutMs = Math.min(8000, Math.max(1, Number(timeoutMs) || 8000))
  maxBytes = Math.min(2 * 1024 * 1024, Math.max(1, Number(maxBytes) || 2 * 1024 * 1024))
  const maxAttempts = Math.max(1, 1 + Math.max(0, Number(retries) || 0))
  let lastResult = null

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await safeFetchOnce(rawUrl, platform, {
        method,
        headers,
        timeoutMs,
        maxBytes,
      })
      if (result.status >= 500 && attempt < maxAttempts) {
        lastResult = result
        await sleep(600 * attempt)
        continue
      }
      return result
    } catch (err) {
      if (attempt < maxAttempts && isRetryableFetchError(err)) {
        await sleep(600 * attempt)
        continue
      }
      throw err
    }
  }

  return lastResult
}


export { validateSyncUrl } from '../security.js'
