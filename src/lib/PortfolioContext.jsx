import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  certificates as defaultCertificates,
  experience as defaultExperience,
  languages as defaultLanguages,
  notes as defaultNotes,
  profile as defaultProfile,
  projectCategories as defaultProjectCategories,
  projects as defaultProjects,
  skillCategories as defaultSkillCategories,
  socialLinks as defaultSocialLinks,
  stats as defaultStats,
} from '../data/portfolioData'
import { subscribePortfolioUpdated } from './liveSync'
import { applyRuntimeTheme } from './themeRuntime'
import { safeUrl } from './url'

const DEFAULT_VALUE = {
  profile: defaultProfile,
  socialLinks: defaultSocialLinks,
  skillCategories: defaultSkillCategories,
  experience: defaultExperience,
  education: [],
  languages: defaultLanguages,
  stats: defaultStats,
  projectCategories: defaultProjectCategories,
  projects: defaultProjects,
  certificates: defaultCertificates,
  notes: defaultNotes,
  theme: null,
  isLive: false,
}

const PortfolioContext = createContext(DEFAULT_VALUE)

function nonEmptyString(value, fallback) {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback
}

function normalizeTimeline(items) {
  return items.map((item) => ({
    ...item,
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    techStack: Array.isArray(item.techStack)
      ? item.techStack
      : Array.isArray(item.stack)
        ? item.stack
        : [],
  }))
}

function normalizeProjects(items) {
  return items.map((item) => ({
    ...item,
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    techStack: Array.isArray(item.techStack) ? item.techStack : [],
    screenshots: Array.isArray(item.screenshots) ? item.screenshots : [],
    coverImage: typeof item.coverImage === 'string' ? item.coverImage : '',
    liveUrl: typeof item.liveUrl === 'string' ? item.liveUrl : '#projects',
    repoUrl: typeof item.repoUrl === 'string' ? item.repoUrl : '',
  }))
}

function normalizeCertificates(items) {
  return items.map((item) => ({
    ...item,
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
    verifyUrl: typeof item.verifyUrl === 'string' ? item.verifyUrl : '',
  }))
}

function normalizeNotes(items) {
  return items.map((item) => ({
    ...item,
    tags: Array.isArray(item.tags) ? item.tags : [],
    content: Array.isArray(item.content) ? item.content : [],
    coverImage: typeof item.coverImage === 'string' ? item.coverImage : '',
  }))
}

function normalizeSkillCategories(items) {
  return items.map((cat) => ({
    ...cat,
    skills: Array.isArray(cat.skills) ? cat.skills : [],
  }))
}

function mergeProfile(apiProfile) {
  if (!apiProfile || typeof apiProfile !== 'object') return defaultProfile
  return {
    ...defaultProfile,
    ...apiProfile,
    name: nonEmptyString(apiProfile.name, defaultProfile.name),
    brand: nonEmptyString(apiProfile.brand, defaultProfile.brand),
    brandPrompt: nonEmptyString(apiProfile.brandPrompt, defaultProfile.brandPrompt),
    handle: nonEmptyString(apiProfile.handle, defaultProfile.handle),
    legacyHandle: nonEmptyString(apiProfile.legacyHandle, defaultProfile.legacyHandle),
    role: nonEmptyString(apiProfile.role, defaultProfile.role),
    location: nonEmptyString(apiProfile.location, defaultProfile.location),
    availability: nonEmptyString(apiProfile.availability, defaultProfile.availability),
    summary: nonEmptyString(apiProfile.summary, defaultProfile.summary),
    tagline: nonEmptyString(apiProfile.tagline, defaultProfile.tagline),
    email: nonEmptyString(apiProfile.email, defaultProfile.email),
    github: nonEmptyString(apiProfile.github, defaultProfile.github),
    website: nonEmptyString(apiProfile.website, defaultProfile.website),
    bio: Array.isArray(apiProfile.bio) ? apiProfile.bio : defaultProfile.bio,
    avatarUrl: typeof apiProfile.avatarUrl === 'string' ? apiProfile.avatarUrl : '',
    resumeUrl: typeof apiProfile.resumeUrl === 'string' ? apiProfile.resumeUrl : '',
    seo:
      apiProfile.seo && typeof apiProfile.seo === 'object'
        ? apiProfile.seo
        : {},
  }
}

function upsertMeta(selector, attr, key, value) {
  if (typeof document === 'undefined' || !value) return
  let meta = document.querySelector(selector)
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute(attr, key)
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', value)
}

function syncSeoMeta(seo) {
  if (!seo || typeof seo !== 'object' || typeof document === 'undefined') return
  const title = typeof seo.title === 'string' ? seo.title.trim() : ''
  const description = typeof seo.description === 'string' ? seo.description.trim() : ''
  const ogImage = safeUrl(seo.ogImage)

  if (title) {
    document.title = title
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
  }
  if (description) {
    upsertMeta('meta[name="description"]', 'name', 'description', description)
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
  }
  if (ogImage) {
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage)
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage)
  }
}

async function fetchJsonIfAvailable(url) {
  try {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    const contentType = res.headers.get('content-type') || ''
    if (!contentType.includes('application/json')) return null
    const payload = await res.json()
    return payload && typeof payload === 'object' ? payload : null
  } catch {
    return null
  }
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(DEFAULT_VALUE)
  const mountedRef = useRef(true)

  const fetchPortfolio = useCallback(async () => {
    // 1. Try live Admin API first; 2. Fall back to static Cloudflare snapshot
    const payload =
      (await fetchJsonIfAvailable('/api/portfolio')) ??
      (await fetchJsonIfAvailable('/portfolio-live.json'))

    if (!mountedRef.current || !payload) return

    // Trust live API/snapshot arrays verbatim (including empty []) once JSON returns
    const liveProjects = Array.isArray(payload.projects)
      ? normalizeProjects(payload.projects)
      : []

    const projectCategories = Array.from(
      new Set(['All', ...liveProjects.map((p) => p.category).filter(Boolean)])
    )

    const mergedProfile = mergeProfile(payload.profile)

    setData({
      profile: mergedProfile,
      socialLinks: Array.isArray(payload.socialLinks) ? payload.socialLinks : [],
      skillCategories: Array.isArray(payload.skillCategories)
        ? normalizeSkillCategories(payload.skillCategories)
        : [],
      experience: Array.isArray(payload.experience)
        ? normalizeTimeline(payload.experience)
        : [],
      education: Array.isArray(payload.education)
        ? normalizeTimeline(payload.education)
        : [],
      languages: Array.isArray(payload.languages) ? payload.languages : [],
      stats: Array.isArray(payload.stats) ? payload.stats : [],
      projectCategories,
      projects: liveProjects,
      certificates: Array.isArray(payload.certificates)
        ? normalizeCertificates(payload.certificates)
        : [],
      notes: Array.isArray(payload.notes) ? normalizeNotes(payload.notes) : [],
      theme: payload.theme || null,
      isLive: true,
    })

    if (payload.theme) {
      applyRuntimeTheme(payload.theme)
    }
    syncSeoMeta(mergedProfile.seo)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    fetchPortfolio()
    const unsubscribe = subscribePortfolioUpdated(fetchPortfolio)

    return () => {
      mountedRef.current = false
      unsubscribe()
    }
  }, [fetchPortfolio])

  const value = useMemo(() => data, [data])

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function usePortfolio() {
  return useContext(PortfolioContext)
}
