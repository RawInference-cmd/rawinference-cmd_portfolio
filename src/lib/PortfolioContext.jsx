import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  profile as emptyProfile,
} from '../data/portfolioData'
import { subscribePortfolioUpdated } from './liveSync'
import { applyRuntimeTheme } from './themeRuntime'
import { safeUrl } from './url'

const EMPTY_VALUE = {
  profile: emptyProfile,
  socialLinks: [],
  skillCategories: [],
  experience: [],
  education: [],
  languages: [],
  stats: [],
  projectCategories: ['All'],
  projects: [],
  certificates: [],
  notes: [],
  theme: null,
  isLive: false,
  isLoading: true,
}

const PortfolioContext = createContext(EMPTY_VALUE)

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
    liveUrl: typeof item.liveUrl === 'string' ? item.liveUrl : '',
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

function normalizeProfile(apiProfile) {
  if (!apiProfile || typeof apiProfile !== 'object') return emptyProfile
  const str = (val) => (typeof val === 'string' ? val : '')
  return {
    name: str(apiProfile.name),
    brand: str(apiProfile.brand),
    brandPrompt: str(apiProfile.brandPrompt),
    handle: str(apiProfile.handle),
    legacyHandle: str(apiProfile.legacyHandle),
    role: str(apiProfile.role),
    location: str(apiProfile.location),
    availability: str(apiProfile.availability),
    summary: str(apiProfile.summary),
    tagline: str(apiProfile.tagline),
    email: str(apiProfile.email),
    github: str(apiProfile.github),
    website: str(apiProfile.website),
    bio: Array.isArray(apiProfile.bio) ? apiProfile.bio : [],
    avatarUrl: str(apiProfile.avatarUrl),
    resumeUrl: str(apiProfile.resumeUrl),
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
  const [data, setData] = useState(EMPTY_VALUE)
  const mountedRef = useRef(true)

  const fetchPortfolio = useCallback(async () => {
    // 1. Try live Admin API first; 2. Fall back to static Cloudflare snapshot
    const payload =
      (await fetchJsonIfAvailable('/api/portfolio')) ??
      (await fetchJsonIfAvailable('/portfolio-live.json'))

    if (!mountedRef.current) return

    if (!payload) {
      setData((prev) => ({ ...prev, isLoading: false }))
      return
    }

    // Strictly render whatever /api/portfolio or /portfolio-live.json returns
    const liveProjects = Array.isArray(payload.projects)
      ? normalizeProjects(payload.projects)
      : []

    const projectCategories = Array.from(
      new Set(['All', ...liveProjects.map((p) => p.category).filter(Boolean)])
    )

    const profile = normalizeProfile(payload.profile)

    setData({
      profile,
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
      isLoading: false,
    })

    if (payload.theme) {
      applyRuntimeTheme(payload.theme)
    }
    syncSeoMeta(profile.seo)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    const timer = window.setTimeout(() => {
      fetchPortfolio()
    }, 0)
    const unsubscribe = subscribePortfolioUpdated(fetchPortfolio)

    return () => {
      window.clearTimeout(timer)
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
