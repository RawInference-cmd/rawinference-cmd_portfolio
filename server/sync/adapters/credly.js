import { safeFetch, sanitizeHttpUrl } from '../../security.js'

function toCredlyJsonUrl(profileUrl) {
  const clean = String(profileUrl || '').trim().replace(/\/+$/, '')
  if (!clean) return ''
  if (clean.endsWith('/badges.json')) return clean
  if (clean.endsWith('/badges')) return `${clean}.json`
  return `${clean}/badges.json`
}

export async function fetchCredlyBadges(profileUrl) {
  const url = toCredlyJsonUrl(profileUrl)
  if (!url) {
    return { status: 'skipped', items: [], message: 'No Credly profile URL configured.' }
  }

  try {
    const res = await safeFetch(url, 'credly', {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'rawinference-cmd-portfolio-sync/1.0',
      },
      timeoutMs: 10000,
      maxBytes: 1024 * 1024,
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Credly returned HTTP ${res.status}.`,
      }
    }

    const json = JSON.parse(res.text || '{}')
    const badges = Array.isArray(json?.data) ? json.data.slice(0, 100) : []

    const items = badges.map((badge) => {
      const tpl = badge.badge_template || {}
      const issuerName =
        tpl.issuer?.entities?.[0]?.entity?.name ||
        tpl.issuer?.summary ||
        'Credly Verified'

      const safeBadgeId = String(badge.id || '').replace(/[^a-zA-Z0-9_-]/g, '')
      const verifyUrl = safeBadgeId
        ? `https://www.credly.com/badges/${safeBadgeId}/public_url`
        : sanitizeHttpUrl(profileUrl)

      return {
        platform: 'credly',
        itemType: 'certificate',
        externalId: safeBadgeId || String(tpl.id || ''),
        title: String(tpl.name || 'Untitled Badge').slice(0, 200),
        issuer: String(issuerName).slice(0, 150),
        category: 'Verified Badge',
        badgeText: 'Credly',
        issueDate: String(badge.issued_at_date || badge.issued_at?.slice(0, 10) || '').slice(0, 30),
        credentialId: safeBadgeId,
        verifyUrl,
        imageUrl: sanitizeHttpUrl(badge.image_url || tpl.image_url || ''),
        summary: String(tpl.description || '').slice(0, 600),
        highlights: Array.isArray(tpl.skills)
          ? tpl.skills.slice(0, 4).map((s) => String(s?.name || '').slice(0, 80)).filter(Boolean)
          : [],
      }
    })

    return {
      status: 'ok',
      items,
      message: `Fetched ${items.length} badge(s) from Credly JSON feed.`,
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: err.name === 'AbortError' ? 'Credly request timed out.' : String(err.message || 'Credly fetch failed.'),
    }
  }
}
