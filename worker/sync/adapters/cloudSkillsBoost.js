import { clampString, sanitizeHttpUrl, sanitizeMediaUrl } from '../../security.js'
import { safeFetch } from '../safeFetch.js'

const MAX_HTML_SLICE = 1024 * 1024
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
  return String(value || '')
    .replace(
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
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchCloudSkillsBoost(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Cloud Skills Boost URL configured.' }
  }

  try {
    const res = await safeFetch(cleanUrl, 'gcp', {
      timeoutMs: 25000,
      maxBytes: 2 * 1024 * 1024,
      retries: 1,
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent':
          'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      },
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Cloud Skills Boost returned HTTP ${res.status}.`,
      }
    }

    const html = res.text.slice(0, MAX_HTML_SLICE)
    let origin = 'https://www.skills.google'
    try {
      origin = new URL(res.url || cleanUrl).origin
    } catch {
      origin = 'https://www.skills.google'
    }

    const items = []
    const seen = new Set()

    const badgeRegex =
      /<div\b[^>]*class=['"][^'"]*\bprofile-badge\b(?!s)[^'"]*['"][^>]*>([\s\S]*?)<\/div>/gi
    let match = badgeRegex.exec(html)
    while (match !== null && items.length < MAX_MATCHES) {
      const block = match[1]
      const titleMatch =
        block.match(/class=['"][^'"]*ql-title-medium[^'"]*['"][^>]*>([\s\S]*?)<\//i) ||
        block.match(/alt=['"]([^'"]+)['"]/i)
      const dateMatch = block.match(/Earned\s+([^<\n]+)/i)
      const linkMatch = block.match(/href=['"]([^'"]+)['"]/i)
      const imgMatch = block.match(/src=['"]([^'"]+)['"]/i)

      const title = clampString(decodeHtml(titleMatch?.[1] || ''), 200)
      if (title && !seen.has(title.toLowerCase())) {
        seen.add(title.toLowerCase())
        const rawHref = linkMatch?.[1] || ''
        const resolvedHref = rawHref
          ? rawHref.startsWith('http')
            ? rawHref
            : `${origin}${rawHref.startsWith('/') ? '' : '/'}${rawHref}`
          : cleanUrl
        const cleanedDate = decodeHtml(dateMatch?.[1] || '')
          .replace(/\s+(EST|EDT|PST|PDT|UTC|GMT)$/i, '')
          .trim()

        items.push({
          platform: 'gcp',
          itemType: 'certificate',
          externalId: clampString(resolvedHref.split('/').pop() || title, 120),
          title,
          issuer: 'Google Cloud Skills Boost',
          category: 'Google Cloud Badge',
          badgeText: 'GCP',
          issueDate: clampString(cleanedDate, 40),
          credentialId: clampString(resolvedHref.split('/').pop() || '', 120),
          verifyUrl: sanitizeHttpUrl(resolvedHref),
          imageUrl: sanitizeMediaUrl(imgMatch?.[1] || ''),
          summary: '',
          highlights: [],
        })
      }
      match = badgeRegex.exec(html)
    }

    return {
      status: items.length > 0 ? 'ok' : 'partial',
      items,
      message:
        items.length > 0
          ? `Extracted ${items.length} badge(s) from Google Cloud Skills Boost.`
          : 'Profile loaded, but no public badge elements were matched.',
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: `Google Cloud Skills Boost sync failed: ${err.message}`,
    }
  }
}
