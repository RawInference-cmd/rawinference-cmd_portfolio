import { afterEach, describe, expect, it, vi } from 'vitest'
import worker from '../../worker/index.js'
import { safeFetch } from '../../worker/sync/safeFetch.js'

function createDb() {
  const queries = []
  const rateCounts = new Map()
  const auditRows = []

  class Statement {
    constructor(sql) {
      this.sql = sql
      this.values = []
    }

    bind(...values) {
      this.values = values
      return this
    }

    async first() {
      queries.push({ sql: this.sql, values: this.values })
      if (/INSERT INTO rate_limits/i.test(this.sql)) {
        const key = this.values[0]
        const count = (rateCounts.get(key) ?? 0) + 1
        rateCounts.set(key, count)
        return { count }
      }
      return null
    }

    async all() {
      queries.push({ sql: this.sql, values: this.values })
      return { results: [], success: true }
    }

    async run() {
      queries.push({ sql: this.sql, values: this.values })
      if (/INSERT INTO audit_logs/i.test(this.sql)) auditRows.push(this.values)
      return { success: true, meta: { changes: 1 } }
    }
  }

  return {
    queries,
    auditRows,
    prepare(sql) {
      return new Statement(sql)
    },
    async batch(statements) {
      return Promise.all(statements.map((statement) => statement.run()))
    },
  }
}

async function request(path, init = {}, env = {}) {
  const db = env.DB ?? createDb()
  const response = await worker.fetch(
    new Request(`https://portfolio.test${path}`, init),
    { DB: db, VERSION: 'test', ...env },
  )
  return { response, db }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Worker request security', () => {
  it('rejects unauthenticated admin requests and unsafe mutations', async () => {
    const admin = await request('/api/admin/profile')
    const missingCsrf = await request('/api/admin/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://portfolio.test' },
      body: JSON.stringify({ name: 'test' }),
    })
    const spoofedOrigin = await request('/api/admin/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.com',
        'X-CSRF-Token': 'spoofed',
      },
      body: JSON.stringify({ name: 'test' }),
    })

    expect(admin.response.status).toBe(401)
    expect(missingCsrf.response.status).toBe(403)
    expect(spoofedOrigin.response.status).toBe(403)
  })

  it('serves health with the required security headers', async () => {
    const { response } = await request('/api/health')
    expect(response.status).toBe(200)
    for (const header of [
      'content-security-policy',
      'strict-transport-security',
      'x-content-type-options',
      'referrer-policy',
    ]) {
      expect(response.headers.get(header)).toBeTruthy()
    }
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  })

  it('serves document routes with the required security headers', async () => {
    const assets = {
      fetch: vi.fn(async () => new Response('<!doctype html>', {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })),
    }

    for (const path of ['/', '/admin']) {
      const { response } = await request(path, {}, { ASSETS: assets })
      expect(response.status).toBe(200)
      for (const header of [
        'content-security-policy',
        'strict-transport-security',
        'x-frame-options',
        'x-content-type-options',
      ]) {
        expect(response.headers.get(header)).toBeTruthy()
      }
    }
    expect(assets.fetch).toHaveBeenCalledTimes(2)
  })

  it('uses parameterized query values for malicious search input', async () => {
    const { response, db } = await request(`/api/projects?search=${encodeURIComponent("' OR 1=1 --")}`)
    expect(response.status).not.toBe(500)
    expect(db.queries.every(({ sql }) => !sql.includes("' OR 1=1 --"))).toBe(true)
  })

  it('rate-limits repeated failed logins and stores only a hashed client IP', async () => {
    const env = {
      SESSION_SECRET: 'test-session-secret-for-security-tests',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: 'invalid-test-hash',
    }
    const { response: csrfResponse } = await request(
      '/api/auth/csrf',
      {
        headers: {
          Origin: 'https://portfolio.test',
          Referer: 'https://portfolio.test/admin',
        },
      },
      env,
    )
    const { csrfToken } = await csrfResponse.json()
    const db = createDb()
    const statuses = []

    for (let attempt = 0; attempt < 12; attempt += 1) {
      const { response } = await request(
        '/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Origin: 'https://portfolio.test',
            Referer: 'https://portfolio.test/admin',
            'CF-Connecting-IP': '203.0.113.9',
            'X-CSRF-Token': csrfToken,
          },
          body: JSON.stringify({ username: 'invalid', password: 'wrong' }),
        },
        { ...env, DB: db },
      )
      statuses.push(response.status)
    }

    expect(statuses).toContain(429)
    expect(db.auditRows.length).toBeGreaterThan(0)
    expect(db.auditRows.every(([, , , ipHash]) => /^[a-f0-9]{64}$/i.test(ipHash))).toBe(true)
  })

  it('rejects SQL injection login input without interpolating it into a query', async () => {
    const env = {
      SESSION_SECRET: 'test-session-secret-for-security-tests',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD_HASH: 'invalid-test-hash',
    }
    const csrfResponse = await request(
      '/api/auth/csrf',
      {
        headers: {
          Origin: 'https://portfolio.test',
          Referer: 'https://portfolio.test/admin',
        },
      },
      env,
    )
    const { csrfToken } = await csrfResponse.response.json()
    const db = createDb()
    const { response } = await request(
      '/api/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://portfolio.test',
          Referer: 'https://portfolio.test/admin',
          'X-CSRF-Token': csrfToken,
        },
        body: JSON.stringify({ username: "' OR 1=1 --", password: 'wrong' }),
      },
      { ...env, DB: db },
    )

    expect(response.status).not.toBe(500)
    expect(db.queries.every(({ sql }) => !sql.includes("' OR 1=1 --"))).toBe(true)
  })

  it('blocks loopback, link-local, untrusted-host, and redirecting SSRF targets', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const urls = [
      'http://127.0.0.1',
      'http://169.254.169.254',
      'https://evil.com',
    ]

    for (const url of urls) {
      await expect(safeFetch(url, 'credly')).rejects.toThrow()
    }
    expect(fetchSpy).not.toHaveBeenCalled()

    fetchSpy.mockResolvedValue(new Response('', { status: 302, headers: { Location: 'http://127.0.0.1' } }))
    await expect(safeFetch('https://www.credly.com/users/test', 'credly')).rejects.toThrow()
  })
})
