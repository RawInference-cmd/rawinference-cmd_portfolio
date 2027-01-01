import { safeFetch } from '../safeFetch.js'
import { sanitizeMediaUrl, sanitizeHttpUrl } from '../../security.js'

const MAX_MATCHES = 150

const HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  '#39': "'",
  '#x27': "'",
  nbsp: '\u00a0',
}

export function decodeHtml(value) {
  return String(value || '').replace(
    /&(?:amp|lt|gt|quot|apos|#39|#x27|nbsp|#\d+|#x[\da-f]+);/gi,
    (entity) => {
      const name = entity.slice(1, -1).toLowerCase()
      if (Object.prototype.hasOwnProperty.call(HTML_ENTITIES, name)) {
        return HTML_ENTITIES[name]
      }

      const codePoint = name[1] === 'x'
        ? Number.parseInt(name.slice(2), 16)
        : Number.parseInt(name.slice(1), 10)
      if (codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) {
        return entity
      }
      return String.fromCodePoint(codePoint)
    },
  )
}

function stripTags(value) {
  const withoutTags = String(value || '').replace(/<[^>]+>/g, ' ')
  return decodeHtml(withoutTags)
    .replace(/\s+/g, ' ')
    .trim()
}

function parseBadges(html, profileUrl) {
  const items = []
  const seen = new Set()
  const add = (title, imageUrl = '', verifyUrl = '') => {
    const cleanTitle = stripTags(title).slice(0, 200)
    const key = cleanTitle.toLowerCase()
    if (!cleanTitle || seen.has(key) || items.length >= MAX_MATCHES) return
    seen.add(key)
    items.push({
      platform: 'gdev',
      itemType: 'certificate',
      externalId: cleanTitle.slice(0, 120),
      title: cleanTitle,
      issuer: 'Google Developer Program',
      category: 'Developer Badge',
      badgeText: 'g.dev',
      issueDate: '',
      credentialId: '',
      verifyUrl: sanitizeHttpUrl(verifyUrl) || profileUrl,
      imageUrl: sanitizeMediaUrl(imageUrl),
      summary: 'Earned on Google Developer Profile.',
      highlights: ['Verified Google Developer Program badge'],
    })
  }

  const jsonLd =
    /<script[^>]{0,160}type=['"]application\/ld\+json['"][^>]{0,160}>([\s\S]{0,65536}?)<\/script>/gi
  for (const match of html.matchAll(jsonLd)) {
    try {
      const data = JSON.parse(match[1])
      const awards = Array.isArray(data.award) ? data.award : [data.award]
      for (const award of awards) {
        add(typeof award === 'string' ? award : award?.name)
      }
    } catch {
      continue
    }
    if (items.length >= MAX_MATCHES) break
  }
  if (items.length) return items

  const cards = html.split(
    /<div[^>]*class=['"][^'"]*\btile\s+badge\s+grid-full\b[^'"]*['"][^>]*>/i
  )
  for (const card of cards.slice(1, MAX_MATCHES + 1)) {
    const title =
      card.match(/class=['"][^'"]*\bbadge-title\b[^'"]*['"][^>]*>([\s\S]{0,300}?)<\//i)?.[1] ||
      card.match(/aria-label=['"]([^'"]{2,220})['"]/i)?.[1]
    if (!title) continue
    const image = card.match(/<img[^>]*src=['"]([^'"]{1,500})['"]/i)?.[1] || ''
    const verify = card.match(/<a[^>]*href=['"]([^'"]{1,500})['"]/i)?.[1] || ''
    add(title, image, verify)
  }
  return items
}

export async function fetchGoogleDevProfile(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Developer Profile URL configured.' }
  }

  try {
    const response = await safeFetch(cleanUrl, 'gdev', {
      headers: { Accept: 'text/html,application/xhtml+xml' },
      timeoutMs: 30000,
      maxBytes: 2 * 1024 * 1024,
    })
    if (!response.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Developer Profile returned HTTP ${response.status}.`,
      }
    }
    const profile = sanitizeHttpUrl(response.url || cleanUrl)
    const items = parseBadges((response.text || '').slice(0, 1024 * 1024), profile)
    return {
      status: items.length ? 'ok' : 'partial',
      items,
      message: items.length
        ? `Extracted ${items.length} badge(s) from Google Developer Profile.`
        : 'Profile reached, but no public badge elements were found.',
    }
  } catch (error) {
    return {
      status: 'error',
      items: [],
      message: String(error?.message || 'Google Developer Profile fetch failed.'),
    }
  }
}
