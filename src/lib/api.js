export async function apiRequest(path, options = {}) {
  const { body, headers, ...rest } = options
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  })

  let data = null
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await res.json()
  }

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

export const authApi = {
  me: () => apiRequest('/api/auth/me'),
  login: (username, password) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    }),
  logout: () =>
    apiRequest('/api/auth/logout', {
      method: 'POST',
    }),
}

export const adminApi = {
  overview: () => apiRequest('/api/admin/overview'),
}
