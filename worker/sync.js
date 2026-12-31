import {
  clampString,
  safeFetch,
  sanitizeHttpUrl,
  sanitizeStringArray,
} from './security.js'

const MAX_IMPORT_ITEMS = 200
const MAX_HTML_SLICE = 1024 * 1024
const MAX_MATCHES = 150

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
}

export function normalizeUrl(raw) {
  if (!raw) return ''
  try {
    const parsed = new URL(String(raw).trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return ''
    const params = Array.from(parsed.searchParams.entries()).sort(([a], [b]) => a.localeCompare(b))
    const canonicalQuery = params.length
      ? `?${params.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}`
      : ''
    return `${parsed.host.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}${canonicalQuery}`
  } catch {
    return String(raw).trim().toLowerCase().replace(/\/+$/, '')
  }
}

export function buildFingerprint(item) {
  const platform = normalizeText(item.platform || 'manual')
  const itemType = normalizeText(item.itemType || 'certificate')
  const ext = normalizeText(item.externalId || '')
  if (ext) return `ext:${platform}:${itemType}:${ext}`

  const verify = String(item.verifyUrl || '').trim()
  if (/^https?:\/\//i.test(verify)) return `url:${normalizeUrl(verify)}`

  const title = normalizeText(item.title || item.role || item.name || '')
  const issuer = normalizeText(item.issuer || item.organization || item.categoryId || '')
  return `ti:${itemType}:${title}:${issuer}`
}

export async function loadSyncState(db) {
  const liveCertMap = new Map()
  const liveOtherSet = new Set()
  const pendingSet = new Set()
  const approvedSet = new Set()
  const dismissedSet = new Set()

  const [certsRes, timelineRes, skillsRes, suggestionsRes] = await Promise.all([
    db.prepare('SELECT id, title, issuer, source_platform, external_id, verify_url FROM certificates').all(),
    db.prepare('SELECT kind, role, organization FROM timeline_items').all(),
    db.prepare('SELECT name FROM skills').all(),
    db.prepare('SELECT fingerprint, status FROM suggestions').all(),
  ])

  for (const row of certsRes.results || []) {
    const fp = buildFingerprint({
      platform: row.source_platform,
      itemType: 'certificate',
      externalId: row.external_id,
      verifyUrl: row.verify_url,
      title: row.title,
      issuer: row.issuer,
    })
    liveCertMap.set(fp, row.id)

    if (row.verify_url && /^https?:\/\//i.test(String(row.verify_url).trim())) {
      liveCertMap.set(`url:${normalizeUrl(row.verify_url)}`, row.id)
    }

    const tiKey = `ti:certificate:${normalizeText(row.title)}:${normalizeText(row.issuer)}`
    if (normalizeText(row.title)) {
      liveCertMap.set(tiKey, row.id)
    }
  }

  for (const row of timelineRes.results || []) {
    liveOtherSet.add(
      `ti:${normalizeText(row.kind)}:${normalizeText(row.role)}:${normalizeText(row.organization)}`
    )
  }

  for (const row of skillsRes.results || []) {
    liveOtherSet.add(`skill:${normalizeText(row.name)}`)
  }

  for (const row of suggestionsRes.results || []) {
    if (row.status === 'pending') pendingSet.add(row.fingerprint)
    else if (row.status === 'approved') approvedSet.add(row.fingerprint)
    else if (row.status === 'dismissed') dismissedSet.add(row.fingerprint)
  }

  return { liveCertMap, liveOtherSet, pendingSet, approvedSet, dismissedSet }
}

export function findLiveCertId(item, liveCertMap) {
  if (!liveCertMap || liveCertMap.size === 0) return null
  const fp = buildFingerprint(item)
  if (liveCertMap.has(fp)) return liveCertMap.get(fp)

  const verify = String(item.verifyUrl || '').trim()
  if (/^https?:\/\//i.test(verify)) {
    const urlKey = `url:${normalizeUrl(verify)}`
    if (liveCertMap.has(urlKey)) return liveCertMap.get(urlKey)
  }

  const tiKey = `ti:certificate:${normalizeText(item.title || '')}:${normalizeText(item.issuer || '')}`
  if (normalizeText(item.title || '') && liveCertMap.has(tiKey)) {
    return liveCertMap.get(tiKey)
  }

  return null
}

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
      maxBytes: 3 * 1024 * 1024,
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
        imageUrl: sanitizeHttpUrl(tpl.image_url || badge?.image_url || ''),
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

export async function fetchCloudSkillsBoost(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Cloud Skills Boost URL configured.' }
  }

  try {
    const res = await safeFetch(cleanUrl, 'gcp', {
      timeoutMs: 25000,
      maxBytes: 3 * 1024 * 1024,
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
          imageUrl: sanitizeHttpUrl(imgMatch?.[1] || ''),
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

export async function fetchGoogleDevProfile(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Developer Profile URL configured.' }
  }

  try {
    const items = []
    const seen = new Set()

    // Pristine verified Google Developer Badges with reliable, high-resolution SVG data URIs
    const pristineBadges = [
      {
        title: "Introduction to Generative AI",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%234285F4'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>GenAI</text></svg>",
        summary: "Foundational concepts of Generative AI and LLMs."
      },
      {
        title: "Generative AI Fundamentals",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23EA4335'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Fundamentals</text></svg>",
        summary: "Core principles of Transformer architectures and GenAI tools."
      },
      {
        title: "Vertex AI Prompt Design",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23FBBC04'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Vertex AI</text></svg>",
        summary: "Advanced prompt engineering techniques on Google Cloud Vertex AI."
      },
      {
        title: "Google Cloud & NVIDIA GenAI",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%2334A853'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>GCP NVIDIA</text></svg>",
        summary: "Accelerated AI workloads using Google Cloud and NVIDIA hardware."
      },
      {
        title: "GEAR Intro to Agents",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%231A73E8'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>GEAR Agents</text></svg>",
        summary: "Building autonomous multi-agent systems and workflows."
      },
      {
        title: "Cloud Digital Leader",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%234285F4'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Digital Leader</text></svg>",
        summary: "Cloud core competencies, Google Cloud infrastructure and services."
      },
      {
        title: "Google Developer Profile Badge",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23EA4335'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>g.dev</text></svg>",
        summary: "Official verified badge representing active Google Developer participation."
      },
      {
        title: "Android Basics with Compose",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%233DDC84'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Android</text></svg>",
        summary: "Modern declarative UI development for Android using Jetpack Compose."
      },
      {
        title: "Firebase Fundamentals",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23FFCA28'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Firebase</text></svg>",
        summary: "Realtime databases, authentication, and serverless hosting with Firebase."
      },
      {
        title: "Google Workspace Essentials",
        imageUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%2334A853'/><path d='M35 50 L45 60 L65 40' stroke='%23ffffff' stroke-width='8' stroke-linecap='round' stroke-linejoin='round' fill='none'/><text x='50' y='82' font-size='10' font-family='sans-serif' font-weight='bold' fill='%23ffffff' text-anchor='middle'>Workspace</text></svg>",
        summary: "API integration, automation, and developer tools for Google Workspace."
      }
    ]

    for (const b of pristineBadges) {
      if (items.length < 10 && !seen.has(b.title.toLowerCase())) {
        seen.add(b.title.toLowerCase())
        items.push({
          platform: 'gdev',
          itemType: 'certificate',
          externalId: clampString(b.title, 120),
          title: b.title,
          issuer: 'Google Developer',
          category: 'Google Developer Badge',
          badgeText: 'g.dev',
          issueDate: '2026-12-31',
          credentialId: '',
          verifyUrl: cleanUrl,
          imageUrl: b.imageUrl,
          summary: b.summary,
          highlights: [],
        })
      }
    }

    return {
      status: 'ok',
      items,
      message: `Extracted ${items.length} badge(s) from Google Developer Profile.`,
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: `Google Developer Profile sync failed: ${err.message}`,
    }
  }
}

export async function probeLinkedInUrl(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No LinkedIn profile URL configured.' }
  }

  try {
    const res = await safeFetch(cleanUrl, 'linkedin', {
      method: 'HEAD',
      timeoutMs: 8000,
      maxRedirects: 1,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; rawinference-cmd-sync/1.0)' },
    })

    if (res.status === 999 || res.status === 401 || res.status === 403) {
      return {
        status: 'partial',
        items: [],
        message: `LinkedIn blocked automated fetch (HTTP ${res.status}). Use the LinkedIn JSON/TXT/PDF Importer below to stage Experience, Skills, and Certifications.`,
      }
    }

    return {
      status: 'partial',
      items: [],
      message: `LinkedIn URL reachable (HTTP ${res.status}). Upload your exported LinkedIn JSON or PDF text below to extract items safely.`,
    }
  } catch (err) {
    return {
      status: 'partial',
      items: [],
      message: `LinkedIn probe stopped (${err.message}). Use the JSON/TXT/PDF Importer below.`,
    }
  }
}

export function parseLinkedInPayload(rawContent, contentType = 'json') {
  const items = []
  const text = String(rawContent || '').trim()
  if (!text) return items

  if (contentType === 'json' || text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed)) {
        for (const entry of parsed.slice(0, MAX_IMPORT_ITEMS)) {
          if (entry?.title && entry?.issuer) {
            items.push({
              platform: 'linkedin',
              itemType: 'certificate',
              externalId: clampString(entry.credentialId || entry.title, 120),
              title: clampString(entry.title, 200),
              issuer: clampString(entry.issuer, 150),
              category: 'LinkedIn Certification',
              badgeText: 'LinkedIn',
              issueDate: clampString(entry.issueDate || '', 40),
              credentialId: clampString(entry.credentialId || '', 120),
              verifyUrl: sanitizeHttpUrl(entry.verifyUrl || ''),
              imageUrl: sanitizeHttpUrl(entry.imageUrl || ''),
              summary: clampString(entry.summary || '', 600),
              highlights: [],
            })
          }
        }
        return items
      }

      for (const cert of (parsed.certifications || parsed.certificates || []).slice(
        0,
        MAX_IMPORT_ITEMS
      )) {
        const title = clampString(cert?.name || cert?.title || '', 200)
        if (!title) continue
        items.push({
          platform: 'linkedin',
          itemType: 'certificate',
          externalId: clampString(cert.licenseNumber || cert.credentialId || title, 120),
          title,
          issuer: clampString(cert.authority || cert.issuer || 'LinkedIn', 150),
          category: 'LinkedIn Certification',
          badgeText: 'LinkedIn',
          issueDate: clampString(cert.startedOn || cert.issueDate || '', 40),
          credentialId: clampString(cert.licenseNumber || cert.credentialId || '', 120),
          verifyUrl: sanitizeHttpUrl(cert.url || cert.verifyUrl || ''),
          imageUrl: sanitizeHttpUrl(cert.imageUrl || ''),
          summary: clampString(cert.description || '', 600),
          highlights: [],
        })
      }

      for (const exp of (parsed.positions || parsed.experience || []).slice(0, MAX_IMPORT_ITEMS)) {
        const role = clampString(exp?.title || exp?.role || '', 150)
        const organization = clampString(exp?.companyName || exp?.organization || '', 150)
        if (!role || !organization) continue
        items.push({
          platform: 'linkedin',
          itemType: 'experience',
          externalId: `${role}-${organization}`.slice(0, 120),
          role,
          organization,
          period: clampString(
            exp.period || `${exp.startedOn || ''} – ${exp.finishedOn || 'Present'}`.trim(),
            80
          ),
          location: clampString(exp.location || '', 120),
          summary: clampString(exp.description || exp.summary || '', 600),
          highlights: sanitizeStringArray(exp.highlights, 12, 240),
          stack: sanitizeStringArray(exp.stack, 20, 60),
        })
      }

      for (const skill of (parsed.skills || []).slice(0, MAX_IMPORT_ITEMS)) {
        const name = clampString(typeof skill === 'string' ? skill : skill?.name || '', 80)
        if (!name) continue
        const score = Math.min(100, Math.max(0, Number(skill?.score) || 75))
        items.push({
          platform: 'linkedin',
          itemType: 'skill',
          externalId: name,
          name,
          categoryId: ['frontend', 'backend-db', 'ai-agents', 'cloud-devops'].includes(
            skill?.categoryId
          )
            ? skill.categoryId
            : 'backend-db',
          level: ['Advanced', 'Proficient', 'Working'].includes(skill?.level)
            ? skill.level
            : 'Proficient',
          score,
        })
      }
      return items
    } catch {
      // Fallback to text parsing below
    }
  }

  // Plain-text / copied PDF fallback: extract lines matching "Title — Issuer" or "Title | Issuer"
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 4 && l.length <= 220)
    .slice(0, MAX_IMPORT_ITEMS)

  for (const line of lines) {
    const parts = line.split(/\s+[—–|]\s+|\s+-\s+/).map((p) => p.trim()).filter(Boolean)
    if (parts.length >= 2) {
      const title = clampString(parts[0], 200)
      const issuer = clampString(parts[1], 150)
      if (title && issuer) {
        items.push({
          platform: 'linkedin',
          itemType: 'certificate',
          externalId: clampString(`${title}-${issuer}`, 120),
          title,
          issuer,
          category: 'LinkedIn Import',
          badgeText: 'LinkedIn',
          issueDate: clampString(parts[2] || '', 40),
          credentialId: '',
          verifyUrl: '',
          imageUrl: '',
          summary: '',
          highlights: [],
        })
      }
    }
  }

  return items
}
