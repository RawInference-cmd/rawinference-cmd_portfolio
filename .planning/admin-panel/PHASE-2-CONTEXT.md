# Admin Panel Phase 2 — Dynamic Theme, Style & Layout Studio Context

**Gathered:** 2026-12-28
**Status:** Ready for execution on `feat/admin-panel-auto-sync`

<decisions>
- **Presets (5):** `Material Lighter`, `Material Ocean Dark`, `Neon / Cyber`, `Minimal Monochrome`, `Custom`
- **Tokens:** `primary`, `secondary`, `accent`, `background`, `surface`, `text`
- **Typography:** Heading + Body font pairing (`JetBrains Mono`, `Inter`, `Space Grotesk`, `Plus Jakarta Sans`) + base font scale (`0.9`–`1.15`)
- **UI & Layout:** Border radius (`sharp` | `rounded` | `pill`), card style (`bordered` | `glass` | `elevated`), layout variant (`terminal` | `bento` | `split`), and Section Order & Visibility manager (Up/Down + Show/Hide toggles)
- **Live Preview:** Built-in real-time interactive preview pane inside `AppearanceStudio.jsx` + **Open Public Site** link
- **Safety Controls:** **Save Draft**, **Publish Changes**, and **Reset to Default** persisted via SQLite `theme_config` (`draft` / `published`)
- **Runtime Injection:** `src/lib/themeRuntime.js` injects CSS custom properties directly onto `document.documentElement` with zero rebuild required
</decisions>
