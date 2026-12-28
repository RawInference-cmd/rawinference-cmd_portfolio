export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function normalizeUrl(url) {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    const path = parsed.pathname.replace(/\/+$/, '').toLowerCase()
    const params = Array.from(parsed.searchParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('&')
    return `${parsed.host.toLowerCase()}${path}${params ? `?${params}` : ''}`
  } catch {
    return ''
  }
}

export function buildFingerprint(item) {
  if (item.itemType === 'skill') {
    return `skill:${normalizeText(item.name || item.title)}`
  }
  const verify = normalizeUrl(item.verifyUrl)
  if (item.externalId && item.platform) {
    return `id:${item.platform}:${String(item.externalId).trim().toLowerCase()}`
  }
  if (verify) {
    return `url:${verify}`
  }
  const title = normalizeText(item.title || item.role || item.name)
  const issuer = normalizeText(item.issuer || item.organization || item.categoryId || '')
  return `ti:${item.itemType || 'certificate'}:${title}:${issuer}`
}

export function loadExistingFingerprints(db) {
  const set = new Set()

  const certs = db
    .prepare('SELECT title, issuer, verify_url, external_id, source_platform FROM certificates')
    .all()
  for (const c of certs) {
    set.add(
      buildFingerprint({
        itemType: 'certificate',
        platform: c.source_platform || 'manual',
        externalId: c.external_id,
        verifyUrl: c.verify_url,
        title: c.title,
        issuer: c.issuer,
      })
    )
    const normUrl = normalizeUrl(c.verify_url)
    if (normUrl) set.add(`url:${normUrl}`)
    set.add(`ti:certificate:${normalizeText(c.title)}:${normalizeText(c.issuer)}`)
  }

  const timeline = db.prepare('SELECT role, organization FROM timeline_items').all()
  for (const t of timeline) {
    set.add(`ti:experience:${normalizeText(t.role)}:${normalizeText(t.organization)}`)
  }

  const skills = db.prepare('SELECT name FROM skills').all()
  for (const s of skills) {
    set.add(`skill:${normalizeText(s.name)}`)
  }

  const suggestions = db.prepare('SELECT fingerprint FROM suggestions').all()
  for (const s of suggestions) {
    set.add(s.fingerprint)
  }

  return set
}

export function isDuplicate(item, existingSet) {
  const fp = buildFingerprint(item)
  if (existingSet.has(fp)) return true

  if (item.itemType === 'skill') {
    return existingSet.has(`skill:${normalizeText(item.name || item.title)}`)
  }

  const normUrl = normalizeUrl(item.verifyUrl)
  if (normUrl && existingSet.has(`url:${normUrl}`)) return true

  const title = normalizeText(item.title || item.role || '')
  const issuer = normalizeText(item.issuer || item.organization || '')
  if (title && existingSet.has(`ti:${item.itemType || 'certificate'}:${title}:${issuer}`)) {
    return true
  }
  return false
}
