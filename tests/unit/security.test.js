import { describe, expect, it } from 'vitest'
import { constantTimeEqual, verifyPbkdf2Hash } from '../../worker/security/crypto.js'
import {
  sanitizeHttpUrl,
  sanitizeJsonValue,
  sanitizeMediaUrl,
  sanitizeObject,
  validateThemeColor,
} from '../../worker/security/validators.js'
import { safeUrl } from '../../src/lib/url.js'

describe('password verification', () => {
  it('compares equal-length secrets and rejects unequal values', () => {
    const same = new TextEncoder().encode('same-secret')
    const different = new TextEncoder().encode('othersecret')
    expect(constantTimeEqual(same, same)).toBe(true)
    expect(constantTimeEqual(same, different)).toBe(false)
    expect(constantTimeEqual(same, new TextEncoder().encode('short'))).toBe(false)
  })

  it('rejects malformed PBKDF2 hashes', async () => {
    await expect(verifyPbkdf2Hash('password', 'not-a-pbkdf2-hash')).resolves.toBe(false)
    await expect(verifyPbkdf2Hash('password', '')).resolves.toBe(false)
  })

  it('performs PBKDF2 with WebCrypto and verifies invalid credentials safely', async () => {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', encoder.encode('password'), 'PBKDF2', false, ['deriveBits'])
    const derived = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode('test-salt'), iterations: 1_000 },
      key,
      256,
    )

    expect(new Uint8Array(derived)).toHaveLength(32)
    await expect(verifyPbkdf2Hash('wrong-password', 'malformed')).resolves.toBe(false)
  })
})

describe('URL and theme input validation', () => {
  it.each(['javascript:alert(1)', 'vbscript:msgbox(1)', 'data:text/html,<script>x</script>'])(
    'rejects unsafe URL schemes: %s',
    (url) => {
      expect(safeUrl(url)).toBeNull()
      expect(sanitizeHttpUrl(url)).toBe('')
      expect(sanitizeMediaUrl(url)).toBe('')
    },
  )

  it('accepts HTTPS and rejects SVG media URLs', () => {
    expect(safeUrl('https://example.com/page')).toBe('https://example.com/page')
    expect(sanitizeHttpUrl('https://example.com/page')).toBe('https://example.com/page')
    expect(sanitizeHttpUrl('http://example.com/page')).toBe('')
    expect(sanitizeMediaUrl('https://example.com/image.svg')).toBe('')
    expect(sanitizeMediaUrl('data:image/svg+xml,<svg></svg>')).toBe('')
  })

  it('rejects malicious CSS values and strips prototype-pollution keys recursively', () => {
    expect(validateThemeColor('#1a2b3c')).toBeTruthy()
    expect(validateThemeColor('url(javascript:alert(1))')).toBeFalsy()
    expect(validateThemeColor('var(--x);background:url(javascript:alert(1))')).toBeFalsy()

    const payload = JSON.parse('{"safe":"ok","__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}')
    const sanitized = sanitizeObject(payload, ['safe', '__proto__', 'constructor', 'prototype'])
    expect(sanitized).toEqual({ safe: 'ok' })
    expect(sanitizeJsonValue(payload)).toEqual({ safe: 'ok' })
    expect({}.polluted).toBeUndefined()
  })
})
