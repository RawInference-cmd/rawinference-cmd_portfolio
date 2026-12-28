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
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '').toLowerCase()
  } catch {
    return String(url).trim().replace(/\/+$/, '').toLowerCase()
  }
}

export function buildFingerprint(item) {
  const verify = normalizeUrl(item.verifyUrl)
  if (verify && verify.startsWith('http') && item.externalId) {
    return `id:${item.platform}:${normalizeText(item.externalId)}`
  }
  if (verify && verify.startsWith('http') && verify.split('/').length > 4) {
    return `url:${verify}`
  }
  const title = normalizeText(item.title || item.role || item.name)
  const issuer = normalizeText(item.issuer || item.organization || item.categoryId || '')
  return `ti:${item.itemType || 'certificate'}:${title}:${issuer}`
}

/**
 * Loads existing fingerprints from live DB tables AND previously resolved suggestions
 * so duplicates or dismissed items are never suggested twice.
 */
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
    if (c.verify_url) set.add(`url:${normalizeUrl(c.verify_url)}`)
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

  const suggestions = db.prepare('SELECT fingerprint, status FROM suggestions').all()
  for (const s of suggestions) {
    set.add(s.fingerprint)
  }

  return set
}

export function isDuplicate(item, existingSet) {
  if (item.itemType === 'skill') {
    return existingSet.has(`skill:${normalizeText(item.name)}`)
  }
  const fp = buildFingerprint(item)
  if (existingSet.has(fp)) return true
  if (item.verifyUrl && existingSet.has(`url:${normalizeUrl(item.verifyUrl)}`)) return true
  const title = normalizeText(item.title || item.role || '')
  const issuer = normalizeText(item.issuer || item.organization || '')
  if (title && existingSet.has(`ti:${item.itemType || 'certificate'}:${title}:${issuer}`)) {
    return true
  }
  return false
}
