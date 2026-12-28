const FETCH_TIMEOUT_MS = 10000

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchGoogleDevProfile(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Developer Profile URL configured.' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(cleanUrl, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'Mozilla/5.0 (compatible; rawinference-cmd-sync/1.0)',
      },
    })

    if (!res.ok) {
      return {
        status: 'error',
        items: [],
        message: `Google Developer Profile returned HTTP ${res.status}.`,
      }
    }

    const html = await res.text()
    const items = []

    // Attempt to extract JSON-LD or structured badge titles
    const ldJsonRegex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi
    let ldMatch
    while ((ldMatch = ldJsonRegex.exec(html)) !== null) {
      try {
        const data = JSON.parse(ldMatch[1])
        const awards = Array.isArray(data.award) ? data.award : []
        for (const award of awards) {
          const title = typeof award === 'string' ? award : award?.name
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
            verifyUrl: cleanUrl,
            imageUrl: '',
            summary: 'Extracted from Google Developer Profile structured metadata.',
            highlights: [],
          })
        }
      } catch {
        // Ignore malformed JSON-LD blocks
      }
    }

    // Fallback: match common badge title markup
    if (items.length === 0) {
      const cardRegex = /class="[^"]*badge-title[^"]*"[^>]*>([\s\S]*?)<\//gi
      let cardMatch
      while ((cardMatch = cardRegex.exec(html)) !== null) {
        const title = stripTags(cardMatch[1])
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
          verifyUrl: cleanUrl,
          imageUrl: '',
          summary: 'Extracted from Google Developer Profile public page.',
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
          : 'Google Developer Profile reachable (client-rendered badges may require manual/Credly feed).',
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: err.name === 'AbortError' ? 'g.dev request timed out.' : err.message,
    }
  } finally {
    clearTimeout(timer)
  }
}
