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
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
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
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': REALISTIC_UA,
      },
      timeoutMs: 35000,
      maxBytes: 3 * 1024 * 1024,
      retries: 1,
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Cloud Skills Boost returned HTTP ${res.status}.`,
      }
    }

    const baseOrigin = new URL(res.url || cleanUrl).origin
    // Cap HTML length before regex parsing to guard against ReDoS
    const html = (res.text || '').slice(0, MAX_HTML_SLICE)
    const items = []
    // Match exact `profile-badge` class (single or double quotes) without matching `profile-badges` container
    const badgeRegex =
      /<div[^>]{0,200}class=['"](?:[^'"]{0,120}\s)?profile-badge(?:\s[^'"]{0,120})?['"][^>]{0,200}>([\s\S]{0,1800}?)<\/div>/gi
    let match

    while ((match = badgeRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
      const chunk = match[1]
      const titleMatch = chunk.match(
        /class=['"][^'"]{0,80}ql-title-medium[^'"]{0,80}['"][^>]{0,120}>([\s\S]{0,300}?)<\//i
      )
      const dateMatch = chunk.match(/Earned\s+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i)
      const imgMatch = chunk.match(/<img[^>]{0,200}src=['"]([^'"]{1,500})['"]/i)
      const hrefMatch = chunk.match(/href=['"]([^'"]{1,500})['"]/i)

      const title = stripTags(titleMatch?.[1] || '').slice(0, 200)
      if (!title) continue

      const rawHref = hrefMatch?.[1] || ''
      const resolvedVerify = rawHref
        ? sanitizeHttpUrl(
            rawHref.startsWith('http')
              ? rawHref
              : `${baseOrigin}${rawHref.startsWith('/') ? '' : '/'}${rawHref}`
          )
        : sanitizeHttpUrl(res.url || cleanUrl)

      items.push({
        platform: 'gcp',
        itemType: 'certificate',
        externalId: (resolvedVerify.split('/').pop() || title).slice(0, 120),
        title,
        issuer: 'Google Cloud Skills Boost',
        category: 'Cloud Badge',
        badgeText: 'GCP Badge',
        issueDate: String(dateMatch?.[1] || '').trim().slice(0, 40),
        credentialId: (resolvedVerify.split('/').pop() || '').slice(0, 120),
        verifyUrl: resolvedVerify,
        imageUrl: sanitizeHttpUrl(imgMatch?.[1] || ''),
        summary: 'Earned via Google Cloud Skills Boost public profile.',
        highlights: ['Verified Google Cloud hands-on skill badge'],
      })
    }

    return {
      status: items.length > 0 ? 'ok' : 'partial',
      items,
      message:
        items.length > 0
          ? `Extracted ${items.length} badge(s) from Google Cloud Skills Boost.`
          : 'Profile reachable, but no public badge elements matched (ensure profile is public).',
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: err.name === 'AbortError' ? 'GCP Skills Boost request timed out.' : String(err.message || 'GCP fetch failed.'),
    }
  }
}
