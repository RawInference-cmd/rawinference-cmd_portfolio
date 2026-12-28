import { clampString, safeFetch, sanitizeHttpUrl, sanitizeStringArray } from '../../security.js'

const MAX_IMPORT_ITEMS = 200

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
        message: `LinkedIn blocked automated fetch (HTTP ${res.status}). Use the LinkedIn JSON/PDF Importer below to stage Experience, Skills, and Certifications.`,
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
      message: `LinkedIn probe stopped (${err.message}). Use the JSON/PDF Importer below.`,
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
      const list = Array.isArray(parsed) ? parsed : null

      if (list) {
        for (const entry of list.slice(0, MAX_IMPORT_ITEMS)) {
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
              summary: clampString(entry.summary || '', 600),
              highlights: [],
            })
          }
        }
        return items
      }

      for (const cert of (parsed.certifications || parsed.certificates || []).slice(0, MAX_IMPORT_ITEMS)) {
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
          period: clampString(exp.period || `${exp.startedOn || ''} – ${exp.finishedOn || 'Present'}`.trim(), 80),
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
          categoryId: ['frontend', 'backend-db', 'ai-agents', 'cloud-devops'].includes(skill?.categoryId)
            ? skill.categoryId
            : 'backend-db',
          level: ['Advanced', 'Proficient', 'Working'].includes(skill?.level) ? skill.level : 'Proficient',
          score,
        })
      }
      return items.slice(0, MAX_IMPORT_ITEMS)
    } catch {
      // Fall through to text parsing
    }
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2)
    .slice(0, 2000)

  let section = ''
  for (const line of lines) {
    if (items.length >= MAX_IMPORT_ITEMS) break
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
      const name = line.replace(/^[•\-*]\s*/, '')
      items.push({
        platform: 'linkedin',
        itemType: 'skill',
        externalId: name,
        name,
        categoryId: 'backend-db',
        level: 'Proficient',
        score: 75,
      })
    } else if (section === 'certs' && line.length < 96) {
      const title = line.replace(/^[•\-*]\s*/, '')
      items.push({
        platform: 'linkedin',
        itemType: 'certificate',
        externalId: title,
        title,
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
