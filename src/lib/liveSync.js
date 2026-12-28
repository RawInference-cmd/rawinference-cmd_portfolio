const CHANNEL_NAME = 'rawinference-portfolio-sync'
const STORAGE_KEY = 'rawinference-portfolio-updated'

export function notifyPortfolioUpdated() {
  const ts = String(Date.now())

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME)
      channel.postMessage({ type: 'updated', ts: Number(ts) })
      channel.close()
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, ts)
    }
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function subscribePortfolioUpdated(callback) {
  if (typeof callback !== 'function') return () => {}

  let channel = null
  const handleChannelMessage = (event) => {
    if (event?.data?.type === 'updated') {
      callback()
    }
  }

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      callback()
    }
  }

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_NAME)
      channel.addEventListener('message', handleChannelMessage)
    }
  } catch {
    channel = null
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage)
  }

  return () => {
    if (channel) {
      try {
        channel.removeEventListener('message', handleChannelMessage)
        channel.close()
      } catch {
        // Ignore close errors
      }
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage)
    }
  }
}
