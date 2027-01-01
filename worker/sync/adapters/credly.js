import { clampString, sanitizeHttpUrl, sanitizeMediaUrl } from '../../security.js'
import { safeFetch } from '../safeFetch.js'

function normalizeCredlyFeedUrl(rawUrl) {
  const parsed = new URL(rawUrl)
  const cleanPath = parsed.pathname.replace(/\/+$/, '').replace(/\/badges(\.json)?$/i, '')
  return `${parsed.origin}${cleanPath}/badges.json`
}

export async function fetchCredlyBadges(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Credly profile URL configured.' }
  }

  let feedUrl
  try {
    feedUrl = normalizeCredlyFeedUrl(cleanUrl)
  } catch {
    return { status: 'error', items: [], message: 'Invalid Credly profile URL.' }
  }

  try {
    const res = await safeFetch(feedUrl, 'credly', {
      timeoutMs: 25000,
      maxBytes: 2 * 1024 * 1024,
      retries: 1,
      headers: {
        Accept: 'application/json',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Credly returned HTTP ${res.status}. Ensure the profile is public.`,
      }
    }

    const json = JSON.parse(res.text)
    const rawBadges = Array.isArray(json?.data) ? json.data : []

    const items = rawBadges.slice(0, MAX_MATCHES).map((badge) => {
      const tpl = badge?.badge_template || {}
      const issuerEntity = badge?.issuer?.entities?.[0]?.entity || {}
      const title = clampString(tpl.name || 'Credly Badge', 200)
      const issuer = clampString(issuerEntity.name || 'Credly Issuer', 150)
      const verifyUrl = sanitizeHttpUrl(
        badge?.public_url || (badge?.id ? `https://www.credly.com/badges/${badge.id}` : cleanUrl)
      )
      return {
        platform: 'credly',
        itemType: 'certificate',
        externalId: clampString(badge?.id || title, 120),
        title,
        issuer,
        category: clampString(tpl.type_category || 'Verified Badge', 80),
        badgeText: 'Credly',
        issueDate: clampString(badge?.issued_at_date || (badge?.issued_at ? String(badge.issued_at).slice(0, 10) : ''), 40),
        credentialId: clampString(badge?.id || '', 120),
        verifyUrl,
        imageUrl: sanitizeMediaUrl(tpl.image_url || badge?.image_url || ''),
        summary: clampString(tpl.description || '', 600),
        highlights: sanitizeStringArray(
          (tpl.skills || []).map((s) => (typeof s === 'string' ? s : s?.name)),
          10,
          120
        ),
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
      message: `Credly sync failed: ${err.message}`,
    }
  }
}
