import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownRight,
  Check,
  Command,
  Copy,
  Globe,
  Mail,
  MapPin,
} from 'lucide-react'
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import BrandMark from './BrandMark'
import heroAvatar from '../assets/hero-avatar.jpg'
import { profile, stats, languages, socialLinks } from '../data/portfolioData'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
}

const socialIconMap = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: Mail,
}

export function BentoHero({ onOpenPalette }) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(profile.email)
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = profile.email
        textArea.style.position = 'fixed'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
      }
      setCopied(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200)
    } catch {
      // Ignore clipboard failures gracefully
    }
  }

  return (
    <section
      id="summary"
      className="relative overflow-x-clip px-4 pt-24 pb-6 sm:px-6 sm:pt-28 sm:pb-8 lg:px-8"
      aria-label="Introduction and summary"
    >
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-12"
      >
        {/* 1. Primary Identity Hero Tile */}
        <motion.div
          variants={itemVariants}
          className="bento-card relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 md:col-span-8"
        >
          {/* Subtle top-left emerald ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/12 blur-3xl dark:bg-emerald-500/18"
          />

          <div className="relative z-10">
            {/* Top Row: Brand badge + Availability pill */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BrandMark variant="badge" />

              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/12 dark:text-emerald-300">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                </span>
                Open to work
              </span>
            </div>

            {/* Display Heading + Sub-identity */}
            <div className="mt-7 sm:mt-8">
              <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] dark:text-white">
                {profile.name}
              </h1>
              <p className="mt-2 font-mono text-sm font-medium text-emerald-600 sm:text-base dark:text-emerald-400">
                {profile.role}
              </p>
            </div>

            {/* Summary Paragraph */}
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-[15px] dark:text-neutral-400">
              {profile.summary}
            </p>
          </div>

          {/* Action Row */}
          <div className="relative z-10 mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-[#080A0F] dark:shadow-emerald-500/15 dark:hover:bg-emerald-400"
            >
              <span>View Projects</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 bg-white/80 px-4 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200 dark:hover:border-white/20 dark:hover:bg-white/[0.08]"
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Copied!
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-neutral-500 dark:text-neutral-400" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenPalette?.()}
              className="no-print inline-flex cursor-pointer items-center gap-2 rounded-xl border border-transparent px-3 py-2.5 font-mono text-xs text-neutral-500 transition-colors hover:border-neutral-200 hover:bg-neutral-100/70 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:text-neutral-400 dark:hover:border-white/10 dark:hover:bg-white/[0.04] dark:hover:text-neutral-200"
              aria-label="Open command palette"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Press</span>
              <kbd className="rounded border border-neutral-300 bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-neutral-300">
                Ctrl+K
              </kbd>
            </button>
          </div>
        </motion.div>

        {/* 2. Portrait Avatar Tile */}
        <motion.div
          variants={itemVariants}
          className="bento-card group relative min-h-[280px] min-w-0 overflow-hidden rounded-3xl sm:min-h-[340px] md:col-span-4 md:min-h-full"
        >
          <img
            src={heroAvatar}
            alt={`Portrait of ${profile.name}`}
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />

          {/* Subtle dark bottom scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#080A0F]/90 via-[#080A0F]/45 to-transparent"
          />

          {/* Overlay Identity Footer */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5">
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-medium text-white">
                @{profile.handle}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-300">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span className="truncate">{profile.location}</span>
              </p>
            </div>
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20"
            />
          </div>
        </motion.div>

        {/* 3. Three Crisp Metric Tiles */}
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 md:col-span-8">
          {stats.map((item) => {
            const isLongValue = item.value.length > 5
            return (
              <motion.div
                key={item.id}
                variants={itemVariants}
                className="bento-card flex min-w-0 flex-col justify-between rounded-3xl p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full bg-emerald-500/80 dark:bg-emerald-400"
                  />
                </div>

                <div className="mt-4">
                  <p
                    className={`font-mono font-bold tracking-tight text-neutral-900 dark:text-white ${
                      isLongValue
                        ? 'text-2xl lg:text-[1.75rem]'
                        : 'text-3xl lg:text-4xl'
                    }`}
                  >
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                    {item.detail}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* 4. Languages & Socials Bento Tile */}
        <motion.div
          variants={itemVariants}
          className="bento-card flex min-w-0 flex-col justify-between gap-5 rounded-3xl p-5 sm:p-6 md:col-span-4"
        >
          {/* Languages */}
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <Globe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Languages</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {languages.map((lang) => (
                <span
                  key={lang.name}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/90 bg-neutral-50/90 px-2.5 py-1 text-xs text-neutral-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-200"
                >
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                    · {lang.level}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Socials */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Connect
              </span>
              <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                @{profile.handle}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {socialLinks.map((social) => {
                const Icon = socialIconMap[social.iconKey] || Mail
                const isExternal = social.url.startsWith('http')
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={social.label}
                    title={`${social.label} (${social.handle})`}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-neutral-200/90 bg-neutral-50/80 text-neutral-700 transition-all hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:border-emerald-400/40 dark:hover:bg-emerald-500/15 dark:hover:text-emerald-300"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

export default BentoHero
