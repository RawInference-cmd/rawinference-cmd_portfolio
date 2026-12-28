import { createContext, useContext, useEffect, useMemo, useState } from 'react'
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
import { applyRuntimeTheme } from './themeRuntime'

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
    bio: Array.isArray(apiProfile.bio) && apiProfile.bio.length > 0 ? apiProfile.bio : defaultProfile.bio,
    avatarUrl: typeof apiProfile.avatarUrl === 'string' ? apiProfile.avatarUrl : '',
    resumeUrl: typeof apiProfile.resumeUrl === 'string' ? apiProfile.resumeUrl : '',
    seo:
      apiProfile.seo && typeof apiProfile.seo === 'object'
        ? apiProfile.seo
        : {},
  }
}

function updateMetaDescription(description) {
  if (typeof document === 'undefined' || !description) return
  let meta = document.querySelector('meta[name="description"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'description')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', description)
}

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(DEFAULT_VALUE)

  useEffect(() => {
    let cancelled = false

    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload || typeof payload !== 'object') return

        const mergedProjects =
          Array.isArray(payload.projects) && payload.projects.length > 0
            ? normalizeProjects(payload.projects)
            : defaultProjects

        const projectCategories = Array.from(
          new Set([
            'All',
            ...defaultProjectCategories,
            ...mergedProjects.map((p) => p.category).filter(Boolean),
          ])
        )

        const mergedProfile = mergeProfile(payload.profile)

        setData({
          profile: mergedProfile,
          socialLinks:
            Array.isArray(payload.socialLinks) && payload.socialLinks.length > 0
              ? payload.socialLinks
              : defaultSocialLinks,
          skillCategories:
            Array.isArray(payload.skillCategories) && payload.skillCategories.length > 0
              ? normalizeSkillCategories(payload.skillCategories)
              : defaultSkillCategories,
          experience:
            Array.isArray(payload.experience) && payload.experience.length > 0
              ? normalizeTimeline(payload.experience)
              : defaultExperience,
          education:
            Array.isArray(payload.education) && payload.education.length > 0
              ? normalizeTimeline(payload.education)
              : [],
          languages:
            Array.isArray(payload.languages) && payload.languages.length > 0
              ? payload.languages
              : defaultLanguages,
          stats:
            Array.isArray(payload.stats) && payload.stats.length > 0
              ? payload.stats
              : defaultStats,
          projectCategories,
          projects: mergedProjects,
          certificates:
            Array.isArray(payload.certificates) && payload.certificates.length > 0
              ? normalizeCertificates(payload.certificates)
              : defaultCertificates,
          notes:
            Array.isArray(payload.notes) && payload.notes.length > 0
              ? normalizeNotes(payload.notes)
              : defaultNotes,
          theme: payload.theme || null,
          isLive: true,
        })

        if (payload.theme) {
          applyRuntimeTheme(payload.theme)
        }
        if (mergedProfile.seo?.title) {
          document.title = mergedProfile.seo.title
        }
        if (mergedProfile.seo?.description) {
          updateMetaDescription(mergedProfile.seo.description)
        }
      })
      .catch(() => {
        // Offline / static fallback: keep bundled defaults silently
      })

    return () => {
      cancelled = true
    }
  }, [])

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
