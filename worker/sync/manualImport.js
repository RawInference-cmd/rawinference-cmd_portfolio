import { clampString, sanitizeHttpUrl, sanitizeMediaUrl } from '../security.js'

function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]
    if (char === '"' && quoted && text[i + 1] === '"') {
      field += '"'
      i += 1
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === ',' && !quoted) {
      row.push(field.trim())
      if (quoted) throw new Error('CSV import contains an unterminated quoted field.')
      field = ''
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1
      row.push(field.trim())
      if (row.some(Boolean)) rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  row.push(field.trim())
  if (row.some(Boolean)) rows.push(row)
  if (!rows.length) return []
  const headers = rows.shift().map((name) => name.toLowerCase().replace(/[^a-z0-9]/g, ''))
  return rows.slice(0, 200).map((cells) =>
    Object.fromEntries(headers.map((key, index) => [key, cells[index] || '']))
  )
}

function normalizeBadge(row) {
  const title = clampString(row?.title || row?.name || row?.badge || '', 200)
  if (!title) return null
  return {
    platform: 'manual',
    itemType: 'certificate',
    externalId: clampString(row?.externalId || row?.externalid || row?.external_id || row?.credentialId || row?.credentialid || title, 120),
    title,
    issuer: clampString(row?.issuer || row?.provider || 'Manual Import', 150),
    category: clampString(row?.category || 'Imported Badge', 80),
    badgeText: clampString(row?.badgeText || row?.badgetext || 'Imported', 40),
    issueDate: clampString(row?.issueDate || row?.issuedate || row?.issue_date || '', 40),
    credentialId: clampString(row?.credentialId || row?.credentialid || row?.credential_id || '', 120),
    verifyUrl: sanitizeHttpUrl(row?.verifyUrl || row?.verifyurl || row?.verify_url || ''),
    imageUrl: sanitizeMediaUrl(row?.imageUrl || row?.imageurl || row?.image_url || ''),
    summary: clampString(row?.summary || '', 600),
    highlights: [],
  }
}

export function parseManualBadges(content, format = 'json') {
  const text = String(content || '').trim()
  if (!text || text.length > 1024 * 1024) throw new Error('Import content is empty or exceeds 1 MB.')
  let rows
  if (format === 'csv') {
    rows = parseCsv(text)
  } else if (format === 'json') {
    const data = JSON.parse(text)
    rows = Array.isArray(data) ? data : data.badges || data.certificates || data.items || []
    if (!Array.isArray(rows)) throw new Error('JSON import must contain an array of badges.')
  } else {
    throw new Error('Import format must be json or csv.')
  }
  return rows.slice(0, 200).map(normalizeBadge).filter(Boolean)
}
