import { motion } from 'framer-motion'
import { Cloud, Cpu, Layers, Network, Server, Sparkles } from 'lucide-react'
import { FaAws } from 'react-icons/fa6'
import {
  SiDocker,
  SiGit,
  SiGo,
  SiGooglecloud,
  SiGooglegemini,
  SiJavascript,
  SiKubernetes,
  SiLangchain,
  SiLaravel,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiVite,
} from 'react-icons/si'
import { skillCategories } from '../data/portfolioData'

const CATEGORY_ICON_MAP = {
  frontend: Layers,
  'backend-db': Server,
  'ai-agents': Cpu,
  'cloud-devops': Cloud,
}

const SKILL_ICON_MAP = {
  react: { Icon: SiReact, colorClass: 'text-[#06B6D4]' },
  tailwind: { Icon: SiTailwindcss, colorClass: 'text-[#38BDF8]' },
  vite: { Icon: SiVite, colorClass: 'text-[#8B5CF6]' },
  javascript: { Icon: SiJavascript, colorClass: 'text-[#F59E0B]' },
  python: { Icon: SiPython, colorClass: 'text-[#3B82F6]' },
  php: { Icon: SiPhp, colorClass: 'text-[#6366F1]' },
  laravel: { Icon: SiLaravel, colorClass: 'text-[#EF4444]' },
  nodejs: { Icon: SiNodedotjs, colorClass: 'text-[#22C55E]' },
  go: { Icon: SiGo, colorClass: 'text-[#06B6D4]' },
  mysql: { Icon: SiMysql, colorClass: 'text-[#0EA5E9]' },
  mongodb: { Icon: SiMongodb, colorClass: 'text-[#10B981]' },
  gemini: { Icon: SiGooglegemini, colorClass: 'text-[#8B5CF6]' },
  langchain: { Icon: SiLangchain, colorClass: 'text-[#14B8A6]' },
  agents: { Icon: Network, colorClass: 'text-[#06B6D4]' },
  gcp: { Icon: SiGooglecloud, colorClass: 'text-[#3B82F6]' },
  aws: { Icon: FaAws, colorClass: 'text-[#F97316]' },
  azure: { Icon: Cloud, colorClass: 'text-[#0EA5E9]' },
  docker: { Icon: SiDocker, colorClass: 'text-[#2496ED]' },
  kubernetes: { Icon: SiKubernetes, colorClass: 'text-[#326CE5]' },
  git: { Icon: SiGit, colorClass: 'text-[#F97316]' },
}

const LEVEL_STYLES = {
  Advanced:
    'border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#0284C7] dark:text-[#22D3EE]',
  Proficient:
    'border-[#3B82F6]/30 bg-[#3B82F6]/10 text-[#2563EB] dark:text-[#60A5FA]',
  Working:
    'border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#7C3AED] dark:text-[#A78BFA]',
}

export function Skills() {
  return (
    <section
      id="skills"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle Ambient Background Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-1/2 left-0 h-72 w-72 -translate-y-1/2 rounded-full bg-[#3B82F6]/10 blur-[110px] dark:bg-[#3B82F6]/10" />
        <div className="absolute right-0 bottom-10 h-72 w-72 rounded-full bg-[#8B5CF6]/10 blur-[110px] dark:bg-[#8B5CF6]/12" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-14 max-w-2xl text-center" data-aos="fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-white/75 px-3.5 py-1 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#7C3AED] backdrop-blur-md dark:border-[#8B5CF6]/25 dark:bg-slate-900/70 dark:text-[#A78BFA]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Technical Arsenal</span>
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
            Skills &amp; <span className="text-gradient-accent">Technologies</span>
          </h2>
          <p className="mt-4 font-sans text-base text-slate-600 dark:text-slate-400">
            A balanced full-stack, cloud, and agentic AI toolkit built for shipping fast, maintainable software.
          </p>
        </div>

        {/* 2x2 Category Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
          {skillCategories.map((category, index) => {
            const CategoryIcon = CATEGORY_ICON_MAP[category.id] || Layers
            return (
              <motion.article
                key={category.id}
                data-aos="fade-up"
                data-aos-delay={index * 70}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-xl transition-shadow hover:border-[#06B6D4]/50 hover:shadow-xl hover:shadow-[#06B6D4]/10 sm:p-7 dark:border-slate-800/90 dark:bg-[#0F172A]/75 dark:hover:border-[#06B6D4]/45 dark:hover:shadow-[#06B6D4]/10"
              >
                {/* Top Gradient Accent Bar */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${category.accentGradient}`}
                />

                {/* Card Header */}
                <div className="flex items-start gap-4">
                  <span
                    className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${category.accentGradient} text-white shadow-md shadow-[#3B82F6]/20 transition-transform duration-300 group-hover:scale-105`}
                  >
                    <CategoryIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {category.title}
                    </h3>
                    <p className="mt-1 font-sans text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>
                </div>

                {/* Skill Pills */}
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {category.skills.map((skill) => {
                    const iconEntry = SKILL_ICON_MAP[skill.iconKey] || {
                      Icon: Sparkles,
                      colorClass: 'text-[#06B6D4]',
                    }
                    const SkillIcon = iconEntry.Icon
                    const levelStyle =
                      LEVEL_STYLES[skill.level] || LEVEL_STYLES.Proficient

                    return (
                      <motion.div
                        key={skill.name}
                        whileHover={{ y: -2, scale: 1.02 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2 text-sm shadow-xs transition-colors hover:border-[#06B6D4]/45 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/75 dark:hover:border-[#06B6D4]/45 dark:hover:bg-slate-900"
                      >
                        <SkillIcon className={`h-4 w-4 shrink-0 ${iconEntry.colorClass}`} />
                        <span className="font-sans font-medium text-slate-800 dark:text-slate-100">
                          {skill.name}
                        </span>
                        {skill.level && (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-wide ${levelStyle}`}
                          >
                            {skill.level}
                          </span>
                        )}
                      </motion.div>
                    )
                  })}
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default Skills
