import { motion } from 'framer-motion'
import { Award, Bot, Cloud, Code2, Layers, MapPin, Sparkles, UserCheck } from 'lucide-react'
import { profile, stats } from '../data/portfolioData'

const PILLARS = [
  {
    id: 'fullstack',
    title: 'Full-Stack Engineering',
    description:
      'End-to-end web products crafted with React, Tailwind CSS, PHP/Laravel, Node.js, Go, and relational/NoSQL databases.',
    Icon: Code2,
    iconBg: 'bg-[#06B6D4]/12 text-[#06B6D4] ring-[#06B6D4]/25',
  },
  {
    id: 'agents',
    title: 'AI & Multi-Agent Workflows',
    description:
      'Designing tool-calling automations, structured LLM prompts, and resilient multi-agent pipelines with Gemini API and LangChain.',
    Icon: Bot,
    iconBg: 'bg-[#8B5CF6]/12 text-[#8B5CF6] ring-[#8B5CF6]/25',
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps Reliability',
    description:
      'Containerized workloads, serverless REST APIs, Kubernetes orchestration, and disciplined Git release workflows across cloud platforms.',
    Icon: Cloud,
    iconBg: 'bg-[#3B82F6]/12 text-[#3B82F6] ring-[#3B82F6]/25',
  },
]

const STAT_ICONS = {
  experience: Layers,
  badges: Award,
  builder: Sparkles,
}

export function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center" data-aos="fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-white/75 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#06B6D4] backdrop-blur-md dark:border-[#06B6D4]/25 dark:bg-slate-900/70">
            <UserCheck className="h-3.5 w-3.5" />
            <span>About Me</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Building Reliable Software &amp;{' '}
            <span className="text-gradient-accent">AI Systems</span>
          </h2>
        </div>

        {/* 2-Column Main Content */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Developer Story */}
          <div
            data-aos="fade-up"
            data-aos-delay="50"
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-2.5 text-sm shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-[#0F172A]/75">
              <span className="font-display font-semibold text-slate-900 dark:text-white">
                {profile.name}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="font-sans text-[#06B6D4] font-medium">
                {profile.role}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="inline-flex items-center gap-1 font-sans text-slate-600 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-[#3B82F6]" />
                {profile.location}
              </span>
            </div>

            <div className="space-y-4 font-sans text-base leading-relaxed text-slate-600 sm:text-[17px] dark:text-slate-300">
              {profile.bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* Right Column: Engineering Focus Card */}
          <div
            data-aos="fade-up"
            data-aos-delay="120"
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-xl sm:p-7 dark:border-slate-800/90 dark:bg-[#0F172A]/75 dark:shadow-black/30">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-br from-[#06B6D4]/20 to-[#8B5CF6]/20 blur-3xl"
              />

              <div className="relative">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#06B6D4]">
                  Core Engineering Focus
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
                  What I Bring to Every Build
                </h3>

                <div className="mt-6 space-y-4">
                  {PILLARS.map(({ id, title, description, Icon, iconBg }) => (
                    <div
                      key={id}
                      className="flex items-start gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 transition-colors hover:border-[#06B6D4]/40 dark:border-slate-800/80 dark:bg-slate-900/60 dark:hover:border-[#06B6D4]/35"
                    >
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {title}
                        </h4>
                        <p className="mt-1 font-sans text-xs leading-relaxed text-slate-600 sm:text-[13px] dark:text-slate-400">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 3-Card Quick-Stats Strip */}
        <div
          data-aos="fade-up"
          data-aos-delay="180"
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3"
        >
          {stats.map((stat) => {
            const Icon = STAT_ICONS[stat.id] || Sparkles
            return (
              <motion.div
                key={stat.id}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-md transition-colors hover:border-[#06B6D4]/50 dark:border-slate-800/90 dark:bg-[#0F172A]/75 dark:hover:border-[#06B6D4]/45"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-3xl font-bold tracking-tight text-gradient-accent sm:text-4xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {stat.label}
                    </p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4]/15 via-[#3B82F6]/15 to-[#8B5CF6]/15 text-[#06B6D4] ring-1 ring-[#06B6D4]/25 transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <p className="mt-3 font-sans text-sm text-slate-600 dark:text-slate-400">
                  {stat.detail}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default About
