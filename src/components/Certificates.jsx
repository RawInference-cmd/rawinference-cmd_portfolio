import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Eye,
  ShieldCheck,
  X,
} from 'lucide-react'
import { certificates } from '../data/portfolioData'

function CredentialBanner({ visualPreset, badgeText, large = false }) {
  const { gradient, pattern, monogram } = visualPreset

  return (
    <div
      className={`relative flex w-full items-center justify-between overflow-hidden bg-gradient-to-br ${gradient} ${
        large ? 'h-48 px-8 sm:h-56' : 'h-40 px-6'
      }`}
    >
      {/* Subtle geometric pattern overlay */}
      {pattern === 'grid' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px]"
        />
      )}
      {pattern === 'radial' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.28),transparent_55%)]"
        />
      )}
      {pattern === 'lines' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[repeating-linear-gradient(-45deg,rgba(255,255,255,0.08),rgba(255,255,255,0.08)_2px,transparent_2px,transparent_14px)]"
        />
      )}
      {pattern === 'nodes' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 140"
          className="absolute inset-0 h-full w-full opacity-25"
        >
          <circle cx="40" cy="35" r="4" fill="white" />
          <circle cx="120" cy="25" r="3" fill="white" />
          <circle cx="190" cy="60" r="5" fill="white" />
          <circle cx="85" cy="95" r="4" fill="white" />
          <circle cx="165" cy="115" r="3" fill="white" />
          <line x1="40" y1="35" x2="120" y2="25" stroke="white" strokeWidth="1.2" />
          <line x1="120" y1="25" x2="190" y2="60" stroke="white" strokeWidth="1.2" />
          <line x1="40" y1="35" x2="85" y2="95" stroke="white" strokeWidth="1.2" />
          <line x1="85" y1="95" x2="165" y2="115" stroke="white" strokeWidth="1.2" />
          <line x1="190" y1="60" x2="165" y2="115" stroke="white" strokeWidth="1.2" />
        </svg>
      )}
      {pattern === 'orbit' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 240 140"
          className="absolute inset-0 h-full w-full opacity-25"
        >
          <ellipse
            cx="175"
            cy="70"
            rx="65"
            ry="28"
            fill="none"
            stroke="white"
            strokeWidth="1.4"
            transform="rotate(-18 175 70)"
          />
          <ellipse
            cx="175"
            cy="70"
            rx="44"
            ry="44"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="175" cy="70" r="5" fill="white" />
        </svg>
      )}

      <div className="relative z-10 flex flex-col gap-2">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>{badgeText}</span>
        </span>
        <span
          className={`font-display font-bold tracking-tight text-white/95 drop-shadow-sm ${
            large ? 'text-5xl' : 'text-4xl'
          }`}
        >
          {monogram}
        </span>
      </div>

      <div className="relative z-10 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white shadow-lg backdrop-blur-md">
        <Award className={large ? 'h-8 w-8' : 'h-7 w-7'} />
      </div>
    </div>
  )
}

export function Certificates() {
  const [selectedCert, setSelectedCert] = useState(null)

  useEffect(() => {
    if (!selectedCert) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedCert(null)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedCert])

  return (
    <section
      id="certificates"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center" data-aos="fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-white/75 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#06B6D4] backdrop-blur-md dark:border-[#06B6D4]/25 dark:bg-slate-900/70">
            <Award className="h-3.5 w-3.5" />
            <span>Credentials</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Verified <span className="text-gradient-accent">Certificates</span>
          </h2>
          <p className="mt-4 font-sans text-base text-slate-600 dark:text-slate-400">
            Hands-on cloud, Linux systems, geospatial ML, and agentic AI milestones validated through practical coursework.
          </p>
        </div>

        {/* 3-Column Responsive Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certificates.map((cert, index) => (
            <motion.article
              key={cert.id}
              data-aos="fade-up"
              data-aos-delay={index * 60}
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              onClick={() => setSelectedCert(cert)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  setSelectedCert(cert)
                }
              }}
              aria-label={`Inspect certificate: ${cert.title}`}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl transition-shadow hover:border-[#06B6D4]/55 hover:shadow-xl hover:shadow-[#06B6D4]/12 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-slate-800/90 dark:bg-[#0F172A]/80 dark:hover:border-[#06B6D4]/45"
            >
              <div className="overflow-hidden">
                <div className="transition-transform duration-500 group-hover:scale-105">
                  <CredentialBanner
                    visualPreset={cert.visualPreset}
                    badgeText={cert.badgeText}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-sans font-semibold text-[#06B6D4]">
                    {cert.issuer}
                  </span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-sans font-medium text-slate-600 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-300">
                    {cert.category}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#06B6D4] dark:text-white dark:group-hover:text-[#22D3EE]">
                  {cert.title}
                </h3>

                <p className="mt-2.5 line-clamp-3 flex-1 font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {cert.summary}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200/75 pt-4 text-sm font-medium dark:border-slate-800/80">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 transition-colors group-hover:text-[#06B6D4] dark:text-slate-300 dark:group-hover:text-[#22D3EE]">
                    <Eye className="h-4 w-4" />
                    <span>Inspect Details</span>
                  </span>
                  <ExternalLink className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#06B6D4]" />
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* AnimatePresence Lightbox Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            key="cert-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <motion.div
              key="cert-modal-panel"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0F172A]"
            >
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Close certificate lightbox"
                className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-slate-950/45 text-white backdrop-blur-md transition-colors hover:bg-slate-950/75"
              >
                <X className="h-5 w-5" />
              </button>

              <CredentialBanner
                visualPreset={selectedCert.visualPreset}
                badgeText={selectedCert.badgeText}
                large
              />

              <div className="max-h-[60vh] overflow-y-auto p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-sans font-semibold text-[#06B6D4]">
                    {selectedCert.issuer}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-sans font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {selectedCert.category}
                  </span>
                </div>

                <h3
                  id="cert-modal-title"
                  className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
                >
                  {selectedCert.title}
                </h3>

                <p className="mt-3 font-sans text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                  {selectedCert.summary}
                </p>

                <div className="mt-6">
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Key Highlights
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {selectedCert.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-sans text-sm text-slate-700 dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedCert(null)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 font-sans text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Close
                  </button>
                  <a
                    href={selectedCert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-5 py-2.5 font-sans text-sm font-semibold text-white shadow-md shadow-[#3B82F6]/25 transition-opacity hover:opacity-95"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export default Certificates
