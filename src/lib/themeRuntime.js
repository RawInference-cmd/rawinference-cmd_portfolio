import { isValidHexColor } from './url'

export const FONT_OPTIONS = [
  { label: 'JetBrains Mono', value: '"JetBrains Mono", ui-monospace, monospace' },
  { label: 'Inter', value: '"Inter", system-ui, sans-serif' },
  { label: 'Space Grotesk', value: '"Space Grotesk", system-ui, sans-serif' },
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
]

export const RADIUS_MAP = {
  sharp: '2px',
  rounded: '10px',
  pill: '20px',
}

export const THEME_PRESETS = {
  'Material Lighter': {
    presetName: 'Material Lighter',
    mode: 'light',
    tokens: {
      primary: '#009688',
      secondary: '#1E88E5',
      accent: '#8E24AA',
      background: '#FAFAFA',
      surface: '#FFFFFF',
      text: '#37474F',
    },
  },
  'Material Ocean Dark': {
    presetName: 'Material Ocean Dark',
    mode: 'dark',
    tokens: {
      primary: '#80CBC4',
      secondary: '#82AAFF',
      accent: '#C792EA',
      background: '#0F111A',
      surface: '#161925',
      text: '#EEFFFF',
    },
  },
  'Neon / Cyber': {
    presetName: 'Neon / Cyber',
    mode: 'dark',
    tokens: {
      primary: '#10B981',
      secondary: '#06B6D4',
      accent: '#A855F7',
      background: '#05070A',
      surface: '#0C1017',
      text: '#E2E8F0',
    },
  },
  'Minimal Monochrome': {
    presetName: 'Minimal Monochrome',
    mode: 'light',
    tokens: {
      primary: '#111827',
      secondary: '#4B5563',
      accent: '#059669',
      background: '#F9FAFB',
      surface: '#FFFFFF',
      text: '#111827',
    },
  },
}

export function getFontFamily(name) {
  const found = FONT_OPTIONS.find((f) => f.label === name)
  return found ? found.value : FONT_OPTIONS[0].value
}

export function applyRuntimeTheme(themeConfig) {
  if (!themeConfig || typeof document === 'undefined') return
  const root = document.documentElement
  const { tokens, typography, ui, layoutVariant, mode } = themeConfig

  if (tokens) {
    if (isValidHexColor(tokens.primary)) root.style.setProperty('--theme-primary', tokens.primary.trim())
    if (isValidHexColor(tokens.secondary)) root.style.setProperty('--theme-secondary', tokens.secondary.trim())
    if (isValidHexColor(tokens.accent)) root.style.setProperty('--theme-accent', tokens.accent.trim())
    if (isValidHexColor(tokens.background)) root.style.setProperty('--theme-bg', tokens.background.trim())
    if (isValidHexColor(tokens.surface)) root.style.setProperty('--theme-surface', tokens.surface.trim())
    if (isValidHexColor(tokens.text)) root.style.setProperty('--theme-text', tokens.text.trim())
  }

  if (typography) {
    root.style.setProperty('--theme-font-heading', getFontFamily(typography.headingFont))
    root.style.setProperty('--theme-font-body', getFontFamily(typography.bodyFont))
    const scale = Number(typography.baseScale)
    if (Number.isFinite(scale)) {
      root.style.setProperty('--theme-scale', String(Math.min(1.3, Math.max(0.8, scale))))
    }
  }

  if (ui) {
    root.style.setProperty('--theme-radius', RADIUS_MAP[ui.radius] || RADIUS_MAP.rounded)
    root.dataset.cardStyle = ['bordered', 'glass', 'elevated'].includes(ui.cardStyle)
      ? ui.cardStyle
      : 'bordered'
  }

  if (layoutVariant) {
    root.dataset.layout = ['terminal', 'bento', 'split'].includes(layoutVariant)
      ? layoutVariant
      : 'terminal'
  }

  if (mode === 'dark' || mode === 'light') {
    root.classList.toggle('dark', mode === 'dark')
    try {
      window.localStorage.setItem('portfolio-material-theme', mode)
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent('portfolio-theme-mode', { detail: mode }))
  }
}
