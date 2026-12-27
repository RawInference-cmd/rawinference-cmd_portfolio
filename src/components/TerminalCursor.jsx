import { useEffect, useRef, useState } from 'react'

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, [role="button"], .cursor-pointer'
const FINE_POINTER_QUERY = '(pointer: fine)'
const LERP_FACTOR = 0.16

function isFinePointer() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(FINE_POINTER_QUERY).matches
}

/**
 * Ultra-Clean Material Minimal Pointer:
 * Keeps the crisp native OS cursor intact and trails a tiny, silky-smooth
 * Material Teal/Blue translucent ring that subtly expands over interactive items.
 */
export function TerminalCursor() {
  const [enabled, setEnabled] = useState(isFinePointer)
  const ringRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }
    const mq = window.matchMedia(FINE_POINTER_QUERY)
    const onChange = () => setEnabled(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    document.documentElement.classList.remove('cli-cursor-active')
    if (!enabled) return undefined

    const ring = ringRef.current
    if (!ring) return undefined

    let targetX = -100
    let targetY = -100
    let currentX = -100
    let currentY = -100
    let visible = false
    let hovering = false
    let pressed = false
    let rafId = null

    const updateVisual = () => {
      const size = pressed ? 18 : hovering ? 34 : 22
      const half = size / 2
      ring.style.width = `${size}px`
      ring.style.height = `${size}px`
      ring.style.opacity = visible ? (hovering ? '0.9' : '0.55') : '0'
      ring.style.transform = `translate3d(${currentX - half}px, ${currentY - half}px, 0)`
      ring.dataset.hover = hovering ? 'true' : 'false'
    }

    const animate = () => {
      currentX += (targetX - currentX) * LERP_FACTOR
      currentY += (targetY - currentY) * LERP_FACTOR
      updateVisual()
      rafId = window.requestAnimationFrame(animate)
    }

    const onMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!visible) {
        currentX = targetX
        currentY = targetY
        visible = true
      }
      const el = e.target
      hovering = Boolean(el && typeof el.closest === 'function' && el.closest(INTERACTIVE_SELECTOR))
    }

    const onDown = () => {
      pressed = true
    }

    const onUp = () => {
      pressed = false
    }

    const onLeave = () => {
      visible = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    rafId = window.requestAnimationFrame(animate)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 z-[100] rounded-full border border-[#009688]/65 bg-[#009688]/10 transition-[width,height,background-color,border-color,opacity] duration-150 ease-out data-[hover=true]:border-[#009688] data-[hover=true]:bg-[#009688]/18 dark:border-[#80CBC4]/65 dark:bg-[#80CBC4]/10 dark:data-[hover=true]:border-[#82AAFF] dark:data-[hover=true]:bg-[#82AAFF]/16"
      style={{
        width: '22px',
        height: '22px',
        opacity: 0,
        willChange: 'transform, width, height',
      }}
    />
  )
}

export default TerminalCursor
