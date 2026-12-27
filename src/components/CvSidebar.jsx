import { useState } from 'react'
import { Check, Copy, ExternalLink, Mail, MapPin } from 'lucide-react'
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import heroAvatar from '../assets/hero-avatar.jpg'
import { BrandMark } from './BrandMark'
import {
  languages,
  profile,
  skillCategories,
  socialLinks,
  stats,
} from '../data/portfolioData'

const proficiencyPercent = (level = '') => {
  const normalized = level.toLowerCase()
  if (normalized.includes('native')) return 100
  if (normalized.includes('fluent')) return 88
  if (normalized.includes('professional')) return 84
  if (normalized.includes('working')) return 65
  return 75
}

const renderSocialIcon = (iconKey) => {
  switch (iconKey) {
    case 'github':
      return <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
    case 'linkedin':
      return <FaLinkedinIn className="h-3.5 w-3.5" aria-hidden="true" />
    case 'twitter':
      return <FaXTwitter className="h-3.5 w-3.5" aria-hidden="true" />
    case 'mail':
    default:
      return <Mail className="h-3.5 w-3.5" aria-hidden="true" />
  }
}

export function CvSidebar() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      const textArea = document.createElement('textarea')
      textArea.value = profile.email
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } finally {
        document.body.removeChild(textArea)
      }
    }
  }

  const githubDisplay = profile.github
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')

  return (
    <aside className="flex flex-col gap-6 border-b border-slate-200 bg-slate-50/70 p-6 sm:p-7 lg:border-r lg:border-b-0 lg:p-6 dark:border-slate-800/90 dark:bg-[#0F131B]/70 print:gap-4 print:border-r print:border-b-0 print:border-slate-200 print:bg-white print:p-5">
      {/* Identity Block */}
      <div className="print-avoid-break flex flex-col gap-3.5">
        <div className="h-24 w-24 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-xs lg:h-28 lg:w-28 dark:border-slate-700/80 dark:bg-slate-800 print:h-22 print:w-22 print:shadow-none">
          <img
            src={heroAvatar}
            alt={`${profile.name} portrait`}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <BrandMark variant="badge" className="w-fit" />

        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 print:text-xl">
            {profile.name}
          </h1>
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {profile.role}
          </p>
        </div>

        <div className="flex items-start gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
          <span
            aria-hidden="true"
            className="mt-1.5 inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-2 ring-emerald-500/25 dark:bg-emerald-400 dark:ring-emerald-400/25"
          />
          <span className="leading-snug">{profile.availability}</span>
        </div>
      </div>

      {/* Contact Block */}
      <section
        aria-label="Contact details"
        className="print-avoid-break border-t border-slate-200 pt-5 dark:border-slate-800/90 print:pt-4"
      >
        <h2 className="mb-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          Contact
        </h2>

        <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
          <li className="flex items-center gap-2.5">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              strokeWidth={1.85}
            />
            <span>{profile.location}</span>
          </li>

          <li className="flex items-start gap-2.5">
            <Mail
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              strokeWidth={1.85}
            />
            <button
              type="button"
              onClick={handleCopyEmail}
              title="Copy email address"
              className="group flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <span className="truncate font-mono text-[11px] print:whitespace-normal print:break-all">
                {profile.email}
              </span>
              <span className="no-print shrink-0 rounded border border-slate-200 bg-white p-1 text-slate-500 transition-colors group-hover:border-emerald-300 group-hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:group-hover:border-emerald-500/50 dark:group-hover:text-emerald-400">
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </span>
            </button>
          </li>

          <li className="flex items-center gap-2.5">
            <FaGithub
              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-w-0 items-center gap-1 truncate font-mono text-[11px] transition-colors hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              <span className="truncate">{githubDisplay}</span>
              <ExternalLink
                className="no-print h-2.5 w-2.5 shrink-0 opacity-60"
                strokeWidth={2}
              />
            </a>
          </li>
        </ul>

        {copied ? (
          <p
            role="status"
            aria-live="polite"
            className="no-print mt-2 font-mono text-[10px] text-emerald-700 dark:text-emerald-400"
          >
            Email copied to clipboard
          </p>
        ) : null}
      </section>

      {/* Key Metrics */}
      <section
        aria-label="Key metrics"
        className="print-avoid-break border-t border-slate-200 pt-5 dark:border-slate-800/90 print:pt-4"
      >
        <h2 className="mb-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          Key Metrics
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {stats.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-md border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#131823] print:bg-slate-50 ${
                idx === stats.length - 1 && stats.length % 2 === 1
                  ? 'col-span-2'
                  : ''
              }`}
            >
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                {item.value}
              </div>
              <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section
        aria-label="Technical skills"
        className="print-avoid-break border-t border-slate-200 pt-5 dark:border-slate-800/90 print:pt-4"
      >
        <h2 className="mb-3.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          Technical Skills
        </h2>

        <div className="space-y-4 print:space-y-2.5">
          {skillCategories.map((category) => (
            <div key={category.id}>
              <h3 className="mb-1.5 font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                {category.title}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {category.skills.map((skill) => (
                  <span
                    key={skill.name}
                    className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10.5px] font-medium text-slate-700 transition-colors hover:border-emerald-400 hover:text-emerald-800 dark:border-slate-800 dark:bg-[#131823] dark:text-slate-300 dark:hover:border-emerald-500/60 dark:hover:text-emerald-300 print:border-slate-300 print:bg-white print:text-slate-800"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section
        aria-label="Languages"
        className="print-avoid-break border-t border-slate-200 pt-5 dark:border-slate-800/90 print:pt-4"
      >
        <h2 className="mb-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          Languages
        </h2>

        <ul className="space-y-2.5">
          {languages.map((lang) => {
            const pct = proficiencyPercent(lang.level)
            return (
              <li key={lang.name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {lang.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    {lang.level}
                  </span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 print:bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 print:bg-emerald-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Profiles / Socials */}
      <section
        aria-label="Profiles and social links"
        className="print-avoid-break border-t border-slate-200 pt-5 dark:border-slate-800/90 print:pt-4"
      >
        <h2 className="mb-3 font-mono text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">
          Profiles
        </h2>

        <div className="flex flex-wrap gap-2">
          {socialLinks.map((social) => {
            const isExternal = social.url.startsWith('http')
            return (
              <a
                key={social.id}
                href={social.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
                aria-label={social.label}
                title={social.handle || social.label}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-800 dark:bg-[#131823] dark:text-slate-300 dark:hover:border-emerald-500/60 dark:hover:text-emerald-400 print:border-slate-300 print:text-slate-700"
              >
                {renderSocialIcon(social.iconKey)}
              </a>
            )
          })}
        </div>
      </section>
    </aside>
  )
}

export default CvSidebar
