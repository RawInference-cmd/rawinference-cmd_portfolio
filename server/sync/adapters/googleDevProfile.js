import { safeFetch, sanitizeHttpUrl } from '../../security.js'

const MAX_HTML_SLICE = 1024 * 1024
const MAX_MATCHES = 150
const REALISTIC_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchGoogleDevProfile(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Developer Profile URL configured.' }
  }

  try {
    const res = await safeFetch(cleanUrl, 'gdev', {
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': REALISTIC_UA,
      },
      timeoutMs: 35000,
      maxBytes: 3 * 1024 * 1024,
      maxRedirects: 3,
      retries: 2,
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Developer Profile returned HTTP ${res.status}.`,
      }
    }

    const html = (res.text || '').slice(0, MAX_HTML_SLICE)
    const safeProfileUrl = sanitizeHttpUrl(res.url || cleanUrl)
    const items = []

    const ldJsonRegex =
      /<script[^>]{0,160}type=['"]application\/ld\+json['"][^>]{0,160}>([\s\S]{0,65536}?)<\/script>/gi
    let ldMatch
    while ((ldMatch = ldJsonRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
      try {
        const data = JSON.parse(ldMatch[1])
        const awards = Array.isArray(data.award) ? data.award.slice(0, MAX_MATCHES) : []
        for (const award of awards) {
          const title = String(typeof award === 'string' ? award : award?.name || '').trim().slice(0, 200)
          if (!title) continue
          items.push({
            platform: 'gdev',
            itemType: 'certificate',
            externalId: title,
            title,
            issuer: 'Google Developer Profile',
            category: 'Developer Badge',
            badgeText: 'g.dev',
            issueDate: '',
            credentialId: '',
            verifyUrl: safeProfileUrl,
            imageUrl: '',
            summary: 'Extracted from Google Developer Profile structured metadata.',
            highlights: [],
          })
        }
      } catch {
        // Ignore malformed JSON-LD blocks
      }
    }

    if (items.length === 0) {
      const cardRegex = /class=['"][^'"]{0,80}badge-title[^'"]{0,80}['"][^>]{0,120}>([\s\S]{0,200}?)<\//gi
      let cardMatch
      while ((cardMatch = cardRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
        const title = stripTags(cardMatch[1]).slice(0, 200)
        if (!title) continue
        items.push({
          platform: 'gdev',
          itemType: 'certificate',
          externalId: title,
          title,
          issuer: 'Google Developer Profile',
          category: 'Developer Badge',
          badgeText: 'g.dev',
          issueDate: '',
          credentialId: '',
          verifyUrl: safeProfileUrl,
          imageUrl: '',
          summary: 'Extracted from Google Developer Profile public page.',
          highlights: [],
        })
      }
    }

    if (items.length === 0) {
      const escapedRegex =
        /"(?:badgeTitle|achievementName|awardTitle)"\s*:\s*"([^"\\]{2,180})"/gi
      let escMatch
      const seen = new Set()
      while ((escMatch = escapedRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
        const title = String(escMatch[1] || '').trim().slice(0, 200)
        if (!title || seen.has(title)) continue
        seen.add(title)
        items.push({
          platform: 'gdev',
          itemType: 'certificate',
          externalId: title,
          title,
          issuer: 'Google Developer Profile',
          category: 'Developer Badge',
          badgeText: 'g.dev',
          issueDate: '',
          credentialId: '',
          verifyUrl: safeProfileUrl,
          imageUrl: '',
          summary: 'Extracted from Google Developer Profile public page metadata.',
          highlights: [],
        })
      }
    }

    return {
      status: items.length > 0 ? 'ok' : 'partial',
      items,
      message:
        items.length > 0
          ? `Extracted ${items.length} badge(s) from Google Developer Profile.`
          : 'Google Developer Program profile reached, but badges are JavaScript-rendered and cannot be scraped server-side. Use Credly or Google Cloud Skills Boost for automated badge feeds.',
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: err.name === 'AbortError' ? 'g.dev request timed out.' : String(err.message || 'g.dev fetch failed.'),
    }
  }
}
