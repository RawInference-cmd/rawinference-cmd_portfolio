const FETCH_TIMEOUT_MS = 10000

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

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'rawinference-cmd-portfolio-sync/1.0',
      },
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Credly returned HTTP ${res.status} for ${url}`,
      }
    }

    const json = await res.json()
    const badges = Array.isArray(json?.data) ? json.data : []

    const items = badges.map((badge) => {
      const tpl = badge.badge_template || {}
      const issuerName =
        tpl.issuer?.entities?.[0]?.entity?.name ||
        tpl.issuer?.summary ||
        'Credly Verified'

      return {
        platform: 'credly',
        itemType: 'certificate',
        externalId: badge.id || tpl.id || '',
        title: tpl.name || 'Untitled Badge',
        issuer: issuerName,
        category: 'Verified Badge',
        badgeText: 'Credly',
        issueDate: badge.issued_at_date || badge.issued_at?.slice(0, 10) || '',
        credentialId: badge.id || '',
        verifyUrl: badge.id ? `https://www.credly.com/badges/${badge.id}/public_url` : profileUrl,
        imageUrl: badge.image_url || tpl.image_url || '',
        summary: tpl.description || '',
        highlights: Array.isArray(tpl.skills)
          ? tpl.skills.slice(0, 4).map((s) => s.name).filter(Boolean)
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
      message: err.name === 'AbortError' ? 'Credly request timed out.' : err.message,
    }
  } finally {
    clearTimeout(timer)
  }
}
