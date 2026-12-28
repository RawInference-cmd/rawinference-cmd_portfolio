const FETCH_TIMEOUT_MS = 10000

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchCloudSkillsBoost(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Cloud Skills Boost URL configured.' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(cleanUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'Mozilla/5.0 (compatible; rawinference-cmd-sync/1.0)',
      },
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Cloud Skills Boost returned HTTP ${res.status}.`,
      }
    }

    const html = await res.text()
    const items = []
    const badgeRegex =
      /<div[^>]*class="[^"]*profile-badge[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<\/div>/gi
    let match

    while ((match = badgeRegex.exec(html)) !== null) {
      const chunk = match[1]
      const titleMatch = chunk.match(/class="[^"]*ql-title-medium[^"]*"[^>]*>([\s\S]*?)<\//i)
      const dateMatch = chunk.match(/Earned\s+([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i)
      const imgMatch = chunk.match(/<img[^>]*src="([^"]+)"/i)
      const hrefMatch = chunk.match(/href="([^"]+)"/i)

      const title = stripTags(titleMatch?.[1] || '')
      if (!title) continue

      const verifyUrl = hrefMatch?.[1]
        ? hrefMatch[1].startsWith('http')
          ? hrefMatch[1]
          : `https://www.cloudskillsboost.google${hrefMatch[1]}`
        : cleanUrl

      items.push({
        platform: 'gcp',
        itemType: 'certificate',
        externalId: verifyUrl.split('/').pop() || title,
        title,
        issuer: 'Google Cloud Skills Boost',
        category: 'Cloud Badge',
        badgeText: 'GCP Badge',
        issueDate: dateMatch?.[1] || '',
        credentialId: verifyUrl.split('/').pop() || '',
        verifyUrl,
        imageUrl: imgMatch?.[1] || '',
        summary: `Earned via Google Cloud Skills Boost public profile.`,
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
      message: err.name === 'AbortError' ? 'GCP Skills Boost request timed out.' : err.message,
    }
  } finally {
    clearTimeout(timer)
  }
}
