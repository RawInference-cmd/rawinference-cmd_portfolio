import { motion } from 'framer-motion'
import { ArrowUp, Mail } from 'lucide-react'
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import { navLinks, profile, socialLinks } from '../data/portfolioData'

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: Mail,
}

export function Footer() {
  const year = new Date().getFullYear()

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative border-t border-slate-200/80 bg-white/75 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#0B1120]/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3">
          {/* Brand Column */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <a
              href="#home"
              className="inline-flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded-lg"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] font-display text-sm font-bold text-white shadow-md shadow-[#3B82F6]/20">
                RS
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {profile.name}
                </span>
                <span className="mt-0.5 font-sans text-xs text-slate-500 dark:text-slate-400">
                  {profile.role}
                </span>
              </span>
            </a>
          </div>

          {/* Quick Links */}
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="font-sans text-sm font-medium text-slate-600 transition-colors hover:text-[#06B6D4] dark:text-slate-400 dark:hover:text-[#22D3EE]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Socials + Back to Top */}
          <div className="flex items-center justify-center gap-3 md:justify-end">
            {socialLinks.map((social) => {
              const Icon = SOCIAL_ICON_MAP[social.iconKey] || FaGithub
              const isExternal = social.url.startsWith('http')
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  aria-label={social.label}
                  title={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-600 transition-colors hover:border-[#06B6D4]/55 hover:text-[#06B6D4] dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400 dark:hover:text-[#22D3EE]"
                >
                  <Icon className="h-4 w-4" />
                </a>
              )
            })}

            <motion.button
              type="button"
              onClick={handleBackToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.94 }}
              aria-label="Back to top"
              title="Back to top"
              className="ml-1 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] text-white shadow-md shadow-[#3B82F6]/25 transition-opacity hover:opacity-95"
            >
              <ArrowUp className="h-4 w-4" />
            </motion.button>
          </div>
        </div>

        {/* Bottom Legal Line */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/75 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800/80 dark:text-slate-400">
          <p className="font-sans">
            &copy; {year} {profile.name}. All rights reserved.
          </p>
          <p className="font-sans">
            Built with React, Tailwind CSS v4.3 &amp; Framer Motion
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
