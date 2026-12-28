const FETCH_TIMEOUT_MS = 8000

/**
 * LinkedIn aggressively blocks automated scraping (HTTP 999 / auth walls).
 * This adapter performs a graceful URL check and recommends the built-in
 * JSON / Text / PDF Importer for reliable extraction.
 */
export async function probeLinkedInUrl(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No LinkedIn profile URL configured.' }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const res = await fetch(cleanUrl, {
      method: 'HEAD',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; rawinference-cmd-sync/1.0)' },
    })
    if (res.status === 999 || res.status === 401 || res.status === 403) {
      return {
        status: 'partial',
        items: [],
        message: `LinkedIn blocked automated fetch (HTTP ${res.status}). Use the LinkedIn JSON/PDF Importer below to stage Experience, Skills, and Certifications.`,
      }
    }
    return {
      status: 'partial',
      items: [],
      message: `LinkedIn URL reachable (HTTP ${res.status}). Upload your exported LinkedIn JSON or PDF text below to extract items safely.`,
    }
  } catch {
    return {
      status: 'partial',
      items: [],
      message:
        'LinkedIn blocks direct server scraping. Upload your exported LinkedIn JSON/PDF below to populate the suggestion queue.',
    }
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Parses an exported LinkedIn JSON payload (or plain text / pasted PDF content)
 * into normalized suggestion items for the review queue.
 */
export function parseLinkedInPayload(rawContent, contentType = 'json') {
  const items = []
  const text = String(rawContent || '').trim()
  if (!text) return items

  if (contentType === 'json' || text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text)
      const list = Array.isArray(parsed) ? parsed : null

      if (list) {
        for (const entry of list) {
          if (entry.title && entry.issuer) {
            items.push({
              platform: 'linkedin',
              itemType: 'certificate',
              externalId: entry.credentialId || entry.title,
              title: entry.title,
              issuer: entry.issuer,
              category: 'LinkedIn Certification',
              badgeText: 'LinkedIn',
              issueDate: entry.issueDate || '',
              credentialId: entry.credentialId || '',
              verifyUrl: entry.verifyUrl || '',
              summary: entry.summary || '',
              highlights: [],
            })
          }
        }
        return items
      }

      for (const cert of parsed.certifications || parsed.certificates || []) {
        const title = cert.name || cert.title
        if (!title) continue
        items.push({
          platform: 'linkedin',
          itemType: 'certificate',
          externalId: cert.licenseNumber || cert.credentialId || title,
          title,
          issuer: cert.authority || cert.issuer || 'LinkedIn',
          category: 'LinkedIn Certification',
          badgeText: 'LinkedIn',
          issueDate: cert.startedOn || cert.issueDate || '',
          credentialId: cert.licenseNumber || cert.credentialId || '',
          verifyUrl: cert.url || cert.verifyUrl || '',
          summary: cert.description || '',
          highlights: [],
        })
      }

      for (const exp of parsed.positions || parsed.experience || []) {
        const role = exp.title || exp.role
        const organization = exp.companyName || exp.organization
        if (!role || !organization) continue
        items.push({
          platform: 'linkedin',
          itemType: 'experience',
          externalId: `${role}-${organization}`,
          role,
          organization,
          period: exp.period || `${exp.startedOn || ''} – ${exp.finishedOn || 'Present'}`.trim(),
          location: exp.location || '',
          summary: exp.description || exp.summary || '',
          highlights: Array.isArray(exp.highlights) ? exp.highlights : [],
          stack: Array.isArray(exp.stack) ? exp.stack : [],
        })
      }

      for (const skill of parsed.skills || []) {
        const name = typeof skill === 'string' ? skill : skill?.name
        if (!name) continue
        items.push({
          platform: 'linkedin',
          itemType: 'skill',
          externalId: name,
          name,
          categoryId: skill?.categoryId || 'backend-db',
          level: skill?.level || 'Proficient',
          score: Number(skill?.score) || 75,
        })
      }
      return items
    } catch {
      // Fall through to text parsing
    }
  }

  // Simple line-based PDF/text extractor (extracts recognizable Skills / Cert lines)
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2)

  let section = ''
  for (const line of lines) {
    const lower = line.toLowerCase()
    if (lower.includes('top skills') || lower === 'skills') {
      section = 'skills'
      continue
    }
    if (lower.includes('certifications') || lower.includes('licenses')) {
      section = 'certs'
      continue
    }
    if (lower.includes('experience') || lower.includes('summary') || lower.includes('education')) {
      section = 'other'
      continue
    }

    if (section === 'skills' && line.length < 48) {
      items.push({
        platform: 'linkedin',
        itemType: 'skill',
        externalId: line,
        name: line.replace(/^[•\-*]\s*/, ''),
        categoryId: 'backend-db',
        level: 'Proficient',
        score: 75,
      })
    } else if (section === 'certs' && line.length < 96) {
      items.push({
        platform: 'linkedin',
        itemType: 'certificate',
        externalId: line,
        title: line.replace(/^[•\-*]\s*/, ''),
        issuer: 'LinkedIn Import',
        category: 'Certification',
        badgeText: 'LinkedIn',
        issueDate: '',
        credentialId: '',
        verifyUrl: '',
        summary: 'Imported from LinkedIn export text.',
        highlights: [],
      })
    }
  }

  return items
}
