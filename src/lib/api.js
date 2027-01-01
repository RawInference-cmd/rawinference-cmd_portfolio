let csrfToken = null
let csrfTokenRequest = null

async function getCsrfToken(forceRefresh = false) {
  if (forceRefresh) {
    if (csrfTokenRequest) return csrfTokenRequest
    csrfToken = null
  }
  if (csrfToken) return csrfToken
  if (!csrfTokenRequest) {
    csrfTokenRequest = fetch('/api/auth/csrf', { credentials: 'include', cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok || typeof data.csrfToken !== 'string' || !data.csrfToken) {
          throw new Error(data?.error || `Could not retrieve CSRF token (${response.status})`)
        }
        csrfToken = data.csrfToken
        return csrfToken
      })
      .finally(() => {
        csrfTokenRequest = null
      })
  }
  return csrfTokenRequest
}

function isBinaryBody(body) {
  return (typeof FormData !== 'undefined' && body instanceof FormData)
    || (typeof Blob !== 'undefined' && body instanceof Blob)
}

function isCsrfFailure(error) {
  return error.status === 403 && /csrf/i.test(error.message || '')
}

export async function apiRequest(path, options = {}) {
  const { body, headers, ...rest } = options
  const method = String(rest.method || 'GET').toUpperCase()
  const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
  const binaryBody = isBinaryBody(body)

  const send = async (token) =>
    fetch(path, {
      credentials: 'include',
      headers: {
        ...(!binaryBody ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
        ...(mutating && token ? { 'X-CSRF-Token': token } : {}),
      },
      body: binaryBody ? body : body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
      method,
    })

  let res = await send(mutating ? await getCsrfToken() : null)

  const readData = async (response) => {
    const contentType = response.headers.get('content-type') || ''
    return contentType.includes('application/json') ? response.json() : null
  }
  let data = await readData(res)

  if (!res.ok) {
    const error = Object.assign(new Error(data?.error || `Request failed (${res.status})`), {
      status: res.status,
      data,
    })
    if (!mutating || !isCsrfFailure(error)) throw error

    res = await send(await getCsrfToken(true))
    data = await readData(res)
    if (!res.ok) {
      throw Object.assign(new Error(data?.error || `Request failed (${res.status})`), {
        status: res.status,
        data,
      })
    }
  }

  return data
}

export const authApi = {
  me: () => apiRequest('/api/auth/me'),
  login: (username, password, turnstileToken) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: { username, password, ...(turnstileToken ? { turnstileToken } : {}) },
    }),
  logout: () =>
    apiRequest('/api/auth/logout', {
      method: 'POST',
    }),
}

export const adminApi = {
  overview: () => apiRequest('/api/admin/overview'),
}
