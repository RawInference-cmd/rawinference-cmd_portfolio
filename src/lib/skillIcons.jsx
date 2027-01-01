/* eslint-disable react/only-export-components */
import {
  Bot,
  Box,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Server,
  Settings,
  Shield,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react'

export const CATEGORY_ICON_OPTIONS = [
  { value: 'layers', label: 'Layers' },
  { value: 'layout', label: 'Layout' },
  { value: 'code', label: 'Code' },
  { value: 'database', label: 'Database' },
  { value: 'server', label: 'Server' },
  { value: 'cpu', label: 'CPU' },
  { value: 'bot', label: 'Bot' },
  { value: 'sparkles', label: 'Sparkles' },
  { value: 'cloud', label: 'Cloud' },
  { value: 'terminal', label: 'Terminal' },
  { value: 'shield', label: 'Shield' },
  { value: 'wrench', label: 'Wrench' },
  { value: 'git-branch', label: 'Git Branch' },
  { value: 'globe', label: 'Globe' },
  { value: 'workflow', label: 'Workflow' },
  { value: 'zap', label: 'Zap' },
  { value: 'box', label: 'Box' },
  { value: 'settings', label: 'Settings' },
]

export const SKILL_ICON_OPTIONS = [
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'react', label: 'React' },
  { value: 'vite', label: 'Vite' },
  { value: 'tailwind', label: 'Tailwind CSS' },
  { value: 'nodejs', label: 'Node.js' },
  { value: 'php', label: 'PHP' },
  { value: 'laravel', label: 'Laravel' },
  { value: 'python', label: 'Python' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
  { value: 'cloudflare', label: 'Cloudflare' },
  { value: 'gcp', label: 'Google Cloud' },
  { value: 'docker', label: 'Docker' },
  { value: 'linux', label: 'Linux' },
  { value: 'git', label: 'Git' },
  { value: 'github', label: 'GitHub' },
  { value: 'wordpress', label: 'WordPress' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'ollama', label: 'Ollama' },
  { value: 'playwright', label: 'Playwright' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'api', label: 'API' },
]

const ICON_COMPONENTS = {
  layers: Layers,
  layout: Layout,
  code: Code2,
  database: Database,
  server: Server,
  cpu: Cpu,
  bot: Bot,
  sparkles: Sparkles,
  cloud: Cloud,
  terminal: Terminal,
  shield: Shield,
  wrench: Wrench,
  'git-branch': GitBranch,
  globe: Globe,
  workflow: Workflow,
  zap: Zap,
  box: Box,
  settings: Settings,
}

const BRAND_MARKS = {
  html: (
    <>
      <path d="M4 3h16l-1.5 17L12 22l-6.5-2L4 3Z" />
      <path d="M8 7h8l-.3 3H9l.2 2.5h6.2l-.4 4-3 1-3-1-.2-2" />
    </>
  ),
  css: (
    <>
      <path d="m4 3 1.5 17L12 22l6.5-2L20 3H4Z" />
      <path d="M8 7h8m-7 3h6m-5 3h4m-3 3h2" />
    </>
  ),
  javascript: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <text x="6.8" y="16.5" className="fill-current stroke-none" fontSize="8" fontWeight="700">JS</text>
    </>
  ),
  typescript: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <text x="5.5" y="16.5" className="fill-current stroke-none" fontSize="7" fontWeight="700">TS</text>
    </>
  ),
  react: (
    <>
      <ellipse cx="12" cy="12" rx="9" ry="3.5" />
      <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="1.4" className="fill-current" />
    </>
  ),
  vite: <path d="m12 2 9 4-9 16L3 6l9-4Zm0 4-3 8 4-2-1 5 4-8-4 2V6Z" />,
  tailwind: (
    <>
      <path d="M4 9c2.7-4.7 7.3-4.7 10 0 1.7 3 4.3 3 6 0-2.7 4.7-7.3 4.7-10 0-1.7-3-4.3-3-6 0Z" />
      <path d="M4 15c2.7-4.7 7.3-4.7 10 0 1.7 3 4.3 3 6 0-2.7 4.7-7.3 4.7-10 0-1.7-3-4.3-3-6 0Z" />
    </>
  ),
  nodejs: (
    <>
      <path d="m12 2 8 4.5v9L12 20l-8-4.5v-9L12 2Z" />
      <text x="7.2" y="14.4" className="fill-current stroke-none" fontSize="7" fontWeight="700">N</text>
    </>
  ),
  php: (
    <>
      <ellipse cx="12" cy="12" rx="10" ry="6" />
      <text x="5" y="14.3" className="fill-current stroke-none" fontSize="6.5" fontWeight="700">PHP</text>
    </>
  ),
  laravel: <path d="m12 2 8 4.5v6L12 17l-5-2.8v3L12 20l8-4.5v2L12 22l-7-4v-5l7 4 6-3.4v-5L12 12 5 8l7-6Zm0 2.3L8.8 6.1 12 7.9l3.2-1.8L12 4.3Z" />,
  python: (
    <>
      <path d="M12 3c-4 0-5 .8-5 3v3h7v2H5c-2 0-3 1.4-3 4s1 4 3 4h3v-3c0-2.3 1.4-3.8 4-3.8h4c2 0 3-1.4 3-3.2V6c0-2-2-3-7-3Z" />
      <circle cx="9" cy="6" r=".7" className="fill-current" />
      <circle cx="15" cy="18" r=".7" className="fill-current" />
    </>
  ),
  mysql: (
    <>
      <path d="M4 17c2-5 4-8 7-8 2 0 3 2 4 2 1 0 2-1 4-1" />
      <path d="M4 17c3 1 5 0 7-2 2-2 4-2 7-1M15 8c1-2 3-3 5-3" />
      <circle cx="16" cy="7" r=".7" className="fill-current" />
    </>
  ),
  postgresql: (
    <>
      <path d="M5 8c0-3 3-5 7-5s7 2 7 5v6c0 4-3 7-7 7s-7-3-7-7V8Z" />
      <path d="M5 9c2 1 4 1 7 0s5-1 7 0M9 11v3m6-3v3" />
    </>
  ),
  sqlite: (
    <>
      <path d="M4 19c8 0 13-5 15-14-5 2-9 7-10 11-1-2-1-5 0-8-4 4-6 8-5 11Z" />
      <path d="M9 16c2-3 5-5 9-7" />
    </>
  ),
  cloudflare: (
    <>
      <path d="M5 17h13a3 3 0 0 0 .4-6A6.5 6.5 0 0 0 6 9.5 3.8 3.8 0 0 0 5 17Z" />
      <path d="m8 15 3-3h5l-3 3h-5Z" />
    </>
  ),
  gcp: (
    <>
      <path d="M8 18H6a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9h-2" />
      <path d="m9 14 3-3 3 3-3 3-3-3Z" />
    </>
  ),
  docker: (
    <>
      <path d="M3 14h16a3 3 0 0 1-3 4H8a5 5 0 0 1-5-4Z" />
      <path d="M6 11h2v2H6zm3 0h2v2H9zm3 0h2v2h-2zm-3-3h2v2H9zm3 0h2v2h-2zM5 8h2v2H5z" />
      <path d="M19 12c1-1 2-1 3-1-.3 2-1.3 3-3 3" />
    </>
  ),
  linux: (
    <>
      <path d="M12 3c-3 0-4 3-4 7 0 2-2 3-2 6 0 2 2 4 6 4s6-2 6-4c0-3-2-4-2-6 0-4-1-7-4-7Z" />
      <path d="M9 11h.1M15 11h.1M10 16h4m-2-3v2" />
    </>
  ),
  git: (
    <>
      <path d="m12 2 10 10-10 10L2 12 12 2Z" />
      <path d="M9 8v8m0-5h5m0 0v5" />
      <circle cx="9" cy="7" r="1" className="fill-current" />
      <circle cx="9" cy="17" r="1" className="fill-current" />
      <circle cx="15" cy="10" r="1" className="fill-current" />
    </>
  ),
  github: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 18v-2c-2-1-3-3-3-5 0-3 3-5 7-5s7 2 7 5c0 2-1 4-3 5v2M9 7 8 4l3 2m4 1 1-3-3 2" />
    </>
  ),
  wordpress: (
    <>
      <circle cx="12" cy="12" r="9" />
      <text x="6.6" y="16" className="fill-current stroke-none" fontSize="11" fontWeight="700">W</text>
    </>
  ),
  gemini: <path d="M12 2c1.2 5.8 4.2 8.8 10 10-5.8 1.2-8.8 4.2-10 10C10.8 16.2 7.8 13.2 2 12 7.8 10.8 10.8 7.8 12 2Z" />,
  ollama: (
    <>
      <path d="M12 3c-4 0-6 3-6 7 0 5 2 9 6 11 4-2 6-6 6-11 0-4-2-7-6-7Z" />
      <path d="M9 10h.1M15 10h.1m-5 5c1.2 1 2.8 1 4 0" />
    </>
  ),
  playwright: (
    <>
      <path d="M3 18 8 6l5 12H3Zm8 0 5-12 5 12h-10Z" />
      <path d="m8 6 5 12m3-12-5 12" />
    </>
  ),
  c: (
    <>
      <circle cx="12" cy="12" r="9" />
      <text x="8" y="16" className="fill-current stroke-none" fontSize="11" fontWeight="700">C</text>
    </>
  ),
  cpp: (
    <>
      <circle cx="12" cy="12" r="9" />
      <text x="5.5" y="15.5" className="fill-current stroke-none" fontSize="7.5" fontWeight="700">C++</text>
    </>
  ),
  go: (
    <>
      <path d="M4 9h8a4 4 0 0 1 0 8H7a4 4 0 0 1-3-4m13-1h3m-3 3h3" />
      <circle cx="9" cy="13" r="1" className="fill-current" />
    </>
  ),
  api: (
    <>
      <path d="M8 5 3 12l5 7m8-14 5 7-5 7m-3-13-2 12" />
      <circle cx="12" cy="12" r="1" className="fill-current" />
    </>
  ),
}

const ICON_KEYS = new Set([
  ...Object.keys(ICON_COMPONENTS),
  ...Object.keys(BRAND_MARKS),
])

const ICON_LABELS = new Map(
  [...CATEGORY_ICON_OPTIONS, ...SKILL_ICON_OPTIONS].map(({ value, label }) => [
    label.trim().toLowerCase(),
    value,
  ])
)

export function normalizeIconKey(rawKey, fallback = 'code') {
  const fallbackKey = String(fallback ?? '').trim().toLowerCase()
  const safeFallback = ICON_KEYS.has(fallbackKey) ? fallbackKey : 'code'
  const raw = String(rawKey ?? '').trim().toLowerCase()
  if (!raw) return safeFallback
  if (raw === 'code (default)') return 'code'
  if (ICON_KEYS.has(raw)) return raw
  return ICON_LABELS.get(raw) || safeFallback
}

export function SkillIcon({ iconKey, fallback = 'code', className = 'w-4 h-4' }) {
  const key = normalizeIconKey(iconKey, fallback)
  const Icon = ICON_COMPONENTS[key]

  if (Icon) {
    return <Icon aria-hidden="true" className={className} strokeWidth={1.8} />
  }

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {BRAND_MARKS[key] || BRAND_MARKS.api}
    </svg>
  )
}
