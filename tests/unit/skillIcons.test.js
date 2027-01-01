import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  CATEGORY_ICON_OPTIONS,
  normalizeIconKey,
  SKILL_ICON_OPTIONS,
} from '../../src/lib/skillIcons.jsx'

describe('skill icon registry', () => {
  it('normalizes valid, formatted, legacy, and unknown icon keys', () => {
    expect(normalizeIconKey('react')).toBe('react')
    expect(normalizeIconKey('  REACT \n')).toBe('react')
    expect(normalizeIconKey('Code (Default)')).toBe('code')
    expect(normalizeIconKey('')).toBe('code')
    expect(normalizeIconKey(null)).toBe('code')
    expect(normalizeIconKey('unknown-category-icon', 'layers')).toBe('layers')
    expect(normalizeIconKey('unknown-skill-icon')).toBe('code')
  })

  it.each([
    ['category', CATEGORY_ICON_OPTIONS],
    ['skill', SKILL_ICON_OPTIONS],
  ])('keeps %s option values unique and normalized', (_type, options) => {
    const values = options.map(({ value }) => value)

    expect(values.every((value) => typeof value === 'string' && value.length > 0)).toBe(true)
    expect(values.every((value) => value === value.toLowerCase())).toBe(true)
    expect(new Set(values).size).toBe(values.length)
    expect(values).not.toContain('Code (Default)')
  })

  it('contains no external CDN URLs', () => {
    const source = readFileSync(new URL('../../src/lib/skillIcons.jsx', import.meta.url), 'utf8')
    expect(source).not.toMatch(/https?:\/\//i)
  })
})
