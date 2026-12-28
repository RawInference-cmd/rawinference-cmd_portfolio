/**
 * Zero-network local privacy-friendly analytics seam.
 *
 * Configure via optional environment variables in `.env`:
 *   VITE_ANALYTICS_PROVIDER = "plausible" | "umami" | "ga4"
 *   VITE_ANALYTICS_ID       = "<domain-or-measurement-id>"
 *
 * When unset (default in local development), all calls are silent no-ops
 * with zero third-party network requests.
 */

const PROVIDER = (import.meta.env.VITE_ANALYTICS_PROVIDER || '').toLowerCase()
const ANALYTICS_ID = import.meta.env.VITE_ANALYTICS_ID || ''

function isEnabled() {
  return Boolean(PROVIDER && ANALYTICS_ID && typeof window !== 'undefined')
}

export function trackEvent(name, props = {}) {
  if (!isEnabled() || !name) return

  try {
    if (PROVIDER === 'plausible' && typeof window.plausible === 'function') {
      window.plausible(name, { props })
    } else if (PROVIDER === 'umami' && window.umami?.track) {
      window.umami.track(name, props)
    } else if (PROVIDER === 'ga4' && typeof window.gtag === 'function') {
      window.gtag('event', name, props)
    }
  } catch {
    // Never let analytics errors interrupt UI behavior
  }
}

export function trackPageView(path) {
  if (!isEnabled()) return
  const pagePath = path || window.location.pathname
  trackEvent('page_view', { path: pagePath })
}

export default {
  trackEvent,
  trackPageView,
}
