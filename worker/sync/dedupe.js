export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
}

export function normalizeUrl(raw) {
  if (!raw) return ''
  try {
    const parsed = new URL(String(raw).trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    const params = Array.from(parsed.searchParams.entries()).sort(([a], [b]) => a.localeCompare(b))
    const canonicalQuery = params.length
      ? `?${params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`
      : ''
    return `${parsed.host.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}${canonicalQuery}`
  } catch {
    return String(raw).trim().toLowerCase().replace(/\/+$/, '')
  }
}

export function buildFingerprint(item) {
  const platform = normalizeText(item.platform || 'manual')
  const itemType = normalizeText(item.itemType || 'certificate')
  const ext = normalizeText(item.externalId || '')
  if (ext) return `ext:${platform}:${itemType}:${ext}`

  const verify = String(item.verifyUrl || '').trim()
  if (/^https?:\/\//i.test(verify)) return `url:${normalizeUrl(verify)}`

  const title = normalizeText(item.title || item.role || item.name || '')
  const issuer = normalizeText(item.issuer || item.organization || item.categoryId || '')
  return `ti:${itemType}:${title}:${issuer}`
}

export async function loadSyncState(db) {
  const liveCertMap = new Map()
  const liveOtherSet = new Set()
  const pendingSet = new Set()
  const approvedSet = new Set()
  const dismissedSet = new Set()

  const [certsRes, timelineRes, skillsRes, suggestionsRes] = await Promise.all([
    db.prepare('SELECT id, title, issuer, source_platform, external_id, verify_url FROM certificates').all(),
    db.prepare('SELECT kind, role, organization FROM timeline_items').all(),
    db.prepare('SELECT name FROM skills').all(),
    db.prepare('SELECT fingerprint, status FROM suggestions').all(),
  ])

  for (const row of certsRes.results || []) {
    const fp = buildFingerprint({
      platform: row.source_platform,
      itemType: 'certificate',
      externalId: row.external_id,
      verifyUrl: row.verify_url,
      title: row.title,
      issuer: row.issuer,
    })
    liveCertMap.set(fp, row.id)

    if (row.verify_url && /^https?:\/\//i.test(String(row.verify_url).trim())) {
      liveCertMap.set(`url:${normalizeUrl(row.verify_url)}`, row.id)
    }

    const tiKey = `ti:certificate:${normalizeText(row.title)}:${normalizeText(row.issuer)}`
    if (normalizeText(row.title)) {
      liveCertMap.set(tiKey, row.id)
    }
  }

  for (const row of timelineRes.results || []) {
    liveOtherSet.add(
      `ti:${normalizeText(row.kind)}:${normalizeText(row.role)}:${normalizeText(row.organization)}`
    )
  }

  for (const row of skillsRes.results || []) {
    liveOtherSet.add(`skill:${normalizeText(row.name)}`)
  }

  for (const row of suggestionsRes.results || []) {
    if (row.status === 'pending') pendingSet.add(row.fingerprint)
    else if (row.status === 'approved') approvedSet.add(row.fingerprint)
    else if (row.status === 'dismissed') dismissedSet.add(row.fingerprint)
  }

  return { liveCertMap, liveOtherSet, pendingSet, approvedSet, dismissedSet }
}

export function findLiveCertId(item, liveCertMap) {
  if (!liveCertMap || liveCertMap.size === 0) return null
  const fp = buildFingerprint(item)
  if (liveCertMap.has(fp)) return liveCertMap.get(fp)

  const verify = String(item.verifyUrl || '').trim()
  if (/^https?:\/\//i.test(verify)) {
    const urlKey = `url:${normalizeUrl(verify)}`
    if (liveCertMap.has(urlKey)) return liveCertMap.get(urlKey)
  }

  const tiKey = `ti:certificate:${normalizeText(item.title || '')}:${normalizeText(item.issuer || '')}`
  if (normalizeText(item.title || '') && liveCertMap.has(tiKey)) {
    return liveCertMap.get(tiKey)
  }

  return null
}
