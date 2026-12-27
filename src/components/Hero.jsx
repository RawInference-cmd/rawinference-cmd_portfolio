import { motion } from 'framer-motion'
import { ArrowRight, Mail, MapPin, Sparkles } from 'lucide-react'
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6'
import { SiGooglecloud, SiGooglegemini, SiPython, SiReact } from 'react-icons/si'
import heroAvatar from '../assets/hero-avatar.jpg'
import { profile, socialLinks } from '../data/portfolioData'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

const SOCIAL_ICON_MAP = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaXTwitter,
  mail: Mail,
}

const FLOATING_BADGES = [
  {
    id: 'react',
    label: 'React',
    Icon: SiReact,
    iconClass: 'text-[#06B6D4]',
    positionClass: 'top-3 left-2 sm:top-6 sm:-left-6 lg:-left-10',
    floatY: [0, -8, 0],
    duration: 4.6,
    delay: 0,
  },
  {
    id: 'python',
    label: 'Python',
    Icon: SiPython,
    iconClass: 'text-[#3B82F6]',
    positionClass: 'top-3 right-2 sm:top-10 sm:-right-6 lg:-right-8',
    floatY: [0, 9, 0],
    duration: 5.2,
    delay: 0.3,
  },
  {
    id: 'gemini',
    label: 'Gemini AI',
    Icon: SiGooglegemini,
    iconClass: 'text-[#8B5CF6]',
    positionClass: 'bottom-16 left-2 sm:bottom-12 sm:-left-6 lg:-left-10',
    floatY: [0, 7, 0],
    duration: 4.9,
    delay: 0.5,
  },
  {
    id: 'gcp',
    label: 'Google Cloud',
    Icon: SiGooglecloud,
    iconClass: 'text-[#0EA5E9]',
    positionClass: 'bottom-3 right-2 sm:bottom-8 sm:-right-4 lg:-right-8',
    floatY: [0, -9, 0],
    duration: 5.5,
    delay: 0.2,
  },
]

export function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-x-clip pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Subtle Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/4 h-[380px] w-[380px] rounded-full bg-[#06B6D4]/15 blur-[110px] dark:bg-[#06B6D4]/12" />
        <div className="absolute top-1/3 right-1/4 h-[360px] w-[360px] rounded-full bg-[#8B5CF6]/15 blur-[120px] dark:bg-[#8B5CF6]/14" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.18)_1px,transparent_0)] [background-size:32px_32px] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(148,163,184,0.08)_1px,transparent_0)]" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Intro, Headline, CTAs & Social Row */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center lg:col-span-7 lg:text-left"
          >
            {/* Availability Pill */}
            <motion.div variants={itemVariants} className="mb-6 flex justify-center lg:justify-start">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-[#06B6D4]/30 bg-white/75 px-4 py-1.5 font-sans text-xs font-medium text-slate-700 shadow-sm backdrop-blur-md sm:text-sm dark:border-[#06B6D4]/25 dark:bg-slate-900/70 dark:text-slate-200">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span>{profile.availability}</span>
              </span>
            </motion.div>

            {/* Name & Gradient Role Headline */}
            <motion.div variants={itemVariants}>
              <p className="mb-2 flex items-center justify-center gap-2 font-sans text-sm font-medium text-slate-600 lg:justify-start dark:text-slate-400">
                <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                <span>Hi, I&apos;m {profile.name}</span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                  {profile.location}
                </span>
              </p>

              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl md:text-6xl xl:text-[64px] dark:text-white">
                <span className="text-gradient-accent">Full-Stack &amp; AI</span>
                <br />
                <span>Agentic Developer</span>
              </h1>
            </motion.div>

            {/* Concise Tagline */}
            <motion.p
              variants={itemVariants}
              className="mx-auto mt-6 max-w-xl font-sans text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0 dark:text-slate-400"
            >
              {profile.tagline}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              variants={itemVariants}
              className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start"
            >
              <motion.a
                href="#projects"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] px-6 py-3.5 font-sans text-sm font-semibold text-white shadow-lg shadow-[#3B82F6]/25 transition-shadow hover:shadow-xl hover:shadow-[#3B82F6]/35 sm:w-auto"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4" />
              </motion.a>

              <motion.a
                href="#contact"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300/80 bg-white/75 px-6 py-3.5 font-sans text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition-colors hover:border-[#06B6D4]/70 hover:text-[#06B6D4] sm:w-auto dark:border-slate-700/90 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-[#06B6D4]/70 dark:hover:text-[#22D3EE]"
              >
                <Mail className="h-4 w-4" />
                <span>Contact Me</span>
              </motion.a>
            </motion.div>

            {/* Social Links Row */}
            <motion.div
              variants={itemVariants}
              className="mt-8 flex items-center justify-center gap-3 lg:justify-start"
            >
              <span className="mr-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-500">
                Connect
              </span>
              {socialLinks.map((social) => {
                const IconComponent = SOCIAL_ICON_MAP[social.iconKey] || FaGithub
                const isExternal = social.url.startsWith('http')
                return (
                  <motion.a
                    key={social.id}
                    href={social.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    whileHover={{ y: -3, scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label={social.label}
                    title={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/75 text-slate-600 shadow-sm backdrop-blur-md transition-colors hover:border-[#06B6D4]/60 hover:text-[#06B6D4] dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-400 dark:hover:border-[#06B6D4]/60 dark:hover:text-[#22D3EE]"
                  >
                    <IconComponent className="h-[18px] w-[18px]" />
                  </motion.a>
                )
              })}
            </motion.div>
          </motion.div>

          {/* Right Column: Stylized Avatar Frame + Floating Tech Badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center py-6 lg:col-span-5"
          >
            <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[380px] lg:max-w-[400px]">
              {/* Outer Gradient Glow Ring */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#06B6D4]/40 via-[#3B82F6]/30 to-[#8B5CF6]/40 opacity-75 blur-2xl dark:opacity-60"
              />

              {/* Glassmorphic Gradient Border Frame */}
              <div className="relative rounded-[1.85rem] bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] p-[2px] shadow-2xl shadow-[#3B82F6]/20">
                <div className="relative overflow-hidden rounded-[1.75rem] bg-slate-950">
                  <img
                    src={heroAvatar}
                    alt={`${profile.name} — ${profile.role}`}
                    className="aspect-square h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                  />

                  {/* Subtle Bottom Caption Overlay */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1120]/90 via-[#0B1120]/45 to-transparent px-5 pt-10 pb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-display text-sm font-semibold text-white">
                          @{profile.handle}
                        </p>
                        <p className="font-sans text-[11px] text-slate-300">
                          38+ Google Cloud Badges
                        </p>
                      </div>
                      <span className="rounded-full border border-[#06B6D4]/40 bg-[#06B6D4]/15 px-2.5 py-0.5 font-sans text-[11px] font-medium text-[#22D3EE] backdrop-blur-sm">
                        Builder
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Animated Tech Badges */}
              {FLOATING_BADGES.map(({ id, label, Icon, iconClass, positionClass, floatY, duration, delay }) => (
                <motion.div
                  key={id}
                  animate={{ y: floatY }}
                  transition={{
                    duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay,
                  }}
                  className={`absolute z-10 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3 py-2 font-sans text-xs font-semibold text-slate-800 shadow-lg shadow-slate-900/10 backdrop-blur-md dark:border-slate-700/80 dark:bg-[#0F172A]/90 dark:text-slate-100 dark:shadow-black/40 ${positionClass}`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
                  <span className="whitespace-nowrap">{label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
