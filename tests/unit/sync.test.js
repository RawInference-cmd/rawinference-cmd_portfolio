import { describe, expect, it } from 'vitest'
import { buildFingerprint, normalizeText } from '../../worker/sync/dedupe.js'
import { parseManualBadges } from '../../worker/sync/manualImport.js'

describe('badge deduplication', () => {
  it('normalizes text and produces stable fingerprints for equivalent badges', () => {
    expect(normalizeText('  Cloud   Security  ')).toBe(normalizeText('cloud security'))
    expect(buildFingerprint({ name: 'Cloud Security', issuer: 'Example' })).toBe(
      buildFingerprint({ name: ' cloud   security ', issuer: 'example' }),
    )
  })
})

describe('manual badge import', () => {
  it('parses JSON and CSV and rejects malformed JSON', () => {
    const json = parseManualBadges(JSON.stringify([{ name: 'Cloud Security', issuer: 'Example' }]), 'json')
    const csv = parseManualBadges('name,issuer\nCloud Security,Example', 'csv')

    expect(json).toHaveLength(1)
    expect(csv).toHaveLength(1)
    expect(() => parseManualBadges('{invalid json', 'json')).toThrow()
  })
})
