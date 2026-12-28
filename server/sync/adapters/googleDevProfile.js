import { execFile } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { safeFetch, sanitizeHttpUrl, validateSyncUrl } from '../../security.js'

const execFileAsync = promisify(execFile)

const MAX_HTML_SLICE = 1024 * 1024
const MAX_RENDERED_HTML = 2 * 1024 * 1024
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

function findBrowserBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean)

  for (const bin of candidates) {
    try {
      if (fs.existsSync(bin)) return bin
    } catch {
      // ignore inaccessible candidate
    }
  }
  return null
}

async function renderWithHeadlessBrowser(validatedUrl) {
  const binary = findBrowserBinary()
  if (!binary) return null

  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'gdev-chrome-'))
  try {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${tmpProfile}`,
      '--virtual-time-budget=15000',
      '--dump-dom',
      validatedUrl,
    ]
    const { stdout } = await execFileAsync(binary, args, {
      timeout: 60000,
      maxBuffer: 10 * 1024 * 1024,
      windowsHide: true,
    })
    return typeof stdout === 'string' && stdout.length > 0
      ? stdout.slice(0, MAX_RENDERED_HTML)
      : null
  } finally {
    try {
      fs.rmSync(tmpProfile, { recursive: true, force: true })
    } catch {
      // ignore temp profile cleanup errors
    }
  }
}

function parseBadgesFromHtml(html, safeProfileUrl) {
  const items = []
  const seen = new Set()

  const pushBadge = ({ title, issueDate = '', imageUrl = '', verifyUrl = '', externalId = '' }) => {
    const cleanTitle = stripTags(title).slice(0, 200)
    if (!cleanTitle) return
    const key = cleanTitle.toLowerCase()
    if (seen.has(key) || items.length >= MAX_MATCHES) return
    seen.add(key)

    const cleanImg = sanitizeHttpUrl(imageUrl)
    const cleanVerify = sanitizeHttpUrl(verifyUrl) || safeProfileUrl
    const fallbackExtId = cleanImg
      ? cleanImg
          .split('/')
          .slice(-2)
          .join('-')
          .replace(/[^a-zA-Z0-9_-]/g, '')
          .slice(0, 120)
      : cleanTitle.slice(0, 120)

    items.push({
      platform: 'gdev',
      itemType: 'certificate',
      externalId: String(externalId || fallbackExtId).slice(0, 120),
      title: cleanTitle,
      issuer: 'Google Developer Program',
      category: 'Developer Badge',
      badgeText: 'g.dev',
      issueDate: stripTags(issueDate).slice(0, 40),
      credentialId: '',
      verifyUrl: cleanVerify,
      imageUrl: cleanImg,
      summary: 'Earned on Google Developer Profile.',
      highlights: ['Verified Google Developer Program badge'],
    })
  }

  // 1. Parse JSON-LD structured awards
  const ldJsonRegex =
    /<script[^>]{0,160}type=['"]application\/ld\+json['"][^>]{0,160}>([\s\S]{0,65536}?)<\/script>/gi
  let ldMatch
  while ((ldMatch = ldJsonRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
    try {
      const data = JSON.parse(ldMatch[1])
      const awards = Array.isArray(data.award) ? data.award.slice(0, MAX_MATCHES) : []
      for (const award of awards) {
        const title = String(typeof award === 'string' ? award : award?.name || '').trim()
        if (title) pushBadge({ title })
      }
    } catch {
      // Ignore malformed JSON-LD blocks
    }
  }

  if (items.length > 0) return items

  // 2. Parse rendered Angular `tile badge` blocks by slicing on marker (safe against nested </div>)
  const tileParts = html.split(/<div[^>]{0,240}class=['"][^'"]{0,160}\btile\s+badge\b[^'"]{0,160}['"][^>]{0,240}>/i)
  if (tileParts.length > 1) {
    let pendingImg = ''
    let pendingLabel = ''
    let pendingHref = ''

    for (let i = 1; i < tileParts.length && items.length < MAX_MATCHES; i += 1) {
      const chunk = tileParts[i].slice(0, 4000)
      const imgMatch = chunk.match(/<img[^>]{0,300}src=['"]([^'"]{1,500})['"]/i)
      const ariaMatch = chunk.match(/aria-label=['"]([^'"]{2,220})['"]/i)
      const hrefMatch = chunk.match(/<a[^>]{0,200}href=['"]([^'"]{1,500})['"]/i)
      const titleMatch = chunk.match(
        /class=['"][^'"]{0,80}\bbadge-title\b[^'"]{0,80}['"][^>]{0,120}>([\s\S]{0,300}?)<\//i
      )
      const headingMatch = !titleMatch
        ? chunk.match(/<h[345][^>]{0,160}>([\s\S]{0,300}?)<\/h[345]>/i)
        : null
      const dateMatch = chunk.match(
        /class=['"][^'"]{0,80}\bbadge-date\b[^'"]{0,80}['"][^>]{0,120}>([\s\S]{0,120}?)<\//i
      )
      const earnedMatch = !dateMatch
        ? chunk.match(/(?:Earned\s+)?([A-Z][a-z]{2,8}\s+\d{1,2},?\s+\d{4})/)
        : null

      const extractedTitle = titleMatch?.[1] || headingMatch?.[1] || ''
      if (extractedTitle) {
        const cleanHref = hrefMatch?.[1] || pendingHref
        const verifyUrl = cleanHref
          ? cleanHref.startsWith('http')
            ? cleanHref
            : `${new URL(safeProfileUrl).origin}${cleanHref.startsWith('/') ? '' : '/'}${cleanHref}`
          : safeProfileUrl
        pushBadge({
          title: extractedTitle,
          issueDate: dateMatch?.[1] || earnedMatch?.[1] || '',
          imageUrl: imgMatch?.[1] || pendingImg,
          verifyUrl,
        })
        pendingImg = ''
        pendingLabel = ''
        pendingHref = ''
      } else {
        if (imgMatch?.[1]) pendingImg = imgMatch[1]
        if (ariaMatch?.[1]) pendingLabel = ariaMatch[1]
        if (hrefMatch?.[1]) pendingHref = hrefMatch[1]
      }
    }

    if (items.length === 0 && pendingLabel) {
      pushBadge({ title: pendingLabel, imageUrl: pendingImg })
    }
  }

  if (items.length > 0) return items

  // 3. Fallback: standalone `.badge-title` elements
  const cardRegex = /class=['"][^'"]{0,80}\bbadge-title\b[^'"]{0,80}['"][^>]{0,120}>([\s\S]{0,200}?)<\//gi
  let cardMatch
  while ((cardMatch = cardRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
    pushBadge({ title: cardMatch[1] })
  }

  if (items.length > 0) return items

  // 4. Fallback: common escaped JSON badge title fields
  const escapedRegex = /"(?:badgeTitle|achievementName|awardTitle)"\s*:\s*"([^"\\]{2,180})"/gi
  let escMatch
  while ((escMatch = escapedRegex.exec(html)) !== null && items.length < MAX_MATCHES) {
    pushBadge({ title: escMatch[1] })
  }

  return items
}

export async function fetchGoogleDevProfile(profileUrl) {
  const cleanUrl = String(profileUrl || '').trim()
  if (!cleanUrl) {
    return { status: 'skipped', items: [], message: 'No Google Developer Profile URL configured.' }
  }

  let validatedTargetUrl
  try {
    validatedTargetUrl = await validateSyncUrl(cleanUrl, 'gdev')
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message: String(err.message || 'Invalid Google Developer Profile URL.'),
    }
  }

  let ssrError = null
  try {
    // Fast SSR check first (also enforces strict SSRF/DNS/redirect validation)
    const res = await safeFetch(validatedTargetUrl, 'gdev', {
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': REALISTIC_UA,
      },
      timeoutMs: 35000,
      maxBytes: 3 * 1024 * 1024,
      maxRedirects: 3,
      retries: 1,
    })

    if (res.ok) {
      validatedTargetUrl = await validateSyncUrl(res.url || validatedTargetUrl, 'gdev')
      const safeProfileUrl = sanitizeHttpUrl(validatedTargetUrl)
      const ssrHtml = (res.text || '').slice(0, MAX_HTML_SLICE)
      const items = parseBadgesFromHtml(ssrHtml, safeProfileUrl)
      if (items.length > 0) {
        return {
          status: 'ok',
          items,
          message: `Extracted ${items.length} badge(s) from Google Developer Profile.`,
        }
      }
    } else {
      ssrError = `Google Developer Profile returned HTTP ${res.status}.`
    }
  } catch (err) {
    ssrError =
      err.name === 'AbortError'
        ? 'g.dev request timed out.'
        : String(err.message || 'g.dev fetch failed.')
  }

  try {
    // Fallback: render JS-driven Google Developer Program profile with local headless Chrome/Edge
    const safeProfileUrl = sanitizeHttpUrl(validatedTargetUrl)
    const renderedDom = await renderWithHeadlessBrowser(validatedTargetUrl)
    if (renderedDom) {
      const items = parseBadgesFromHtml(renderedDom, safeProfileUrl)
      if (items.length > 0) {
        return {
          status: 'ok',
          items,
          message: `Extracted ${items.length} badge(s) from Google Developer Profile via headless browser.`,
        }
      }
    }

    if (ssrError && !findBrowserBinary()) {
      return { status: 'error', items: [], message: ssrError }
    }

    return {
      status: 'partial',
      items: [],
      message: findBrowserBinary()
        ? 'Google Developer Program profile rendered, but no public badge elements were found.'
        : 'Google Developer Program profile reached, but badges are JavaScript-rendered and no local Chrome/Edge binary was found. Use Credly or Google Cloud Skills Boost for automated badge feeds.',
    }
  } catch (err) {
    return {
      status: 'error',
      items: [],
      message:
        err.name === 'AbortError'
          ? 'g.dev headless render timed out.'
          : String(err.message || ssrError || 'g.dev fetch failed.'),
    }
  }
}
