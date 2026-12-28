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
    if (tokens.primary) root.style.setProperty('--theme-primary', tokens.primary)
    if (tokens.secondary) root.style.setProperty('--theme-secondary', tokens.secondary)
    if (tokens.accent) root.style.setProperty('--theme-accent', tokens.accent)
    if (tokens.background) root.style.setProperty('--theme-bg', tokens.background)
    if (tokens.surface) root.style.setProperty('--theme-surface', tokens.surface)
    if (tokens.text) root.style.setProperty('--theme-text', tokens.text)
  }

  if (typography) {
    root.style.setProperty('--theme-font-heading', getFontFamily(typography.headingFont))
    root.style.setProperty('--theme-font-body', getFontFamily(typography.bodyFont))
    if (typography.baseScale) {
      root.style.setProperty('--theme-scale', String(typography.baseScale))
    }
  }

  if (ui) {
    root.style.setProperty('--theme-radius', RADIUS_MAP[ui.radius] || RADIUS_MAP.rounded)
    root.dataset.cardStyle = ui.cardStyle || 'bordered'
  }

  if (layoutVariant) {
    root.dataset.layout = layoutVariant
  }

  if (mode === 'dark' || mode === 'light') {
    root.classList.toggle('dark', mode === 'dark')
  }
}
