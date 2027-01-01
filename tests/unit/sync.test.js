import { describe, expect, it } from 'vitest'
import { buildFingerprint, normalizeText } from '../../worker/sync/dedupe.js'
import { parseManualBadges } from '../../worker/sync/manualImport.js'
import { decodeHtml as decodeGoogleDevProfileHtml } from '../../worker/sync/adapters/googleDevProfile.js'
import { decodeHtml as decodeCloudSkillsBoostHtml } from '../../worker/sync/adapters/cloudSkillsBoost.js'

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

describe('HTML entity decoding', () => {
  it.each([
    ['Google Dev Profile', decodeGoogleDevProfileHtml],
    ['Cloud Skills Boost', decodeCloudSkillsBoostHtml],
  ])('%s decodes entities in a single pass', (_adapter, decodeHtml) => {
    expect(decodeHtml('&amp;lt;script&amp;gt;')).toBe('&lt;script&gt;')
    expect(decodeHtml('&apos;&#39;&#x27;&#65;&#x42;')).toBe("'''AB")
    expect(decodeHtml('A&nbsp;B')).toMatch(/^A\sB$/)
  })
})
