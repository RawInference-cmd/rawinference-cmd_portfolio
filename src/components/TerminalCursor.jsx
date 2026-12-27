import { useEffect, useRef, useState } from 'react'

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, [role="button"], .cursor-pointer'

const FINE_POINTER_QUERY = '(pointer: fine)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const LERP_FACTOR = 0.2

function canActivateCursor() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  )
}

export function TerminalCursor() {
  const [enabled, setEnabled] = useState(canActivateCursor)

  const dotRef = useRef(null)
  const reticleRef = useRef(null)
  const frameRef = useRef(null)
  const glyphRef = useRef(null)
  const cornerRefs = useRef([])
  const tickRefs = useRef([])

  // Subscribe to pointer & reduced-motion media query changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }

    const pointerMq = window.matchMedia(FINE_POINTER_QUERY)
    const motionMq = window.matchMedia(REDUCED_MOTION_QUERY)
    const handleMediaChange = () => {
      setEnabled(pointerMq.matches && !motionMq.matches)
    }

    handleMediaChange()
    pointerMq.addEventListener('change', handleMediaChange)
    motionMq.addEventListener('change', handleMediaChange)

    return () => {
      pointerMq.removeEventListener('change', handleMediaChange)
      motionMq.removeEventListener('change', handleMediaChange)
    }
  }, [])

  // Manage root class, RAF lerp loop, and direct DOM transforms
  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('cli-cursor-active')
      return undefined
    }

    const root = document.documentElement
    root.classList.add('cli-cursor-active')

    let targetX = -100
    let targetY = -100
    let currentX = -100
    let currentY = -100
    let visible = false
    let hovering = false
    let pressed = false
    let rafId = null

    const applyVisualState = () => {
      const dot = dotRef.current
      const reticle = reticleRef.current
      const frame = frameRef.current
      const glyph = glyphRef.current

      if (dot) {
        dot.style.opacity = visible ? '1' : '0'
      }
      if (reticle) {
        reticle.style.opacity = visible ? '1' : '0'
      }
      if (frame) {
        const size = hovering ? 38 : 28
        frame.style.width = `${size}px`
        frame.style.height = `${size}px`

        const scale = pressed ? 0.82 : hovering ? 1.06 : 1
        frame.style.transform = `translate(-50%, -50%) scale(${scale})`
        frame.style.opacity = hovering ? '1' : '0.82'
        frame.style.boxShadow = hovering
          ? '0 0 14px rgba(16, 185, 129, 0.28), inset 0 0 8px rgba(16, 185, 129, 0.08)'
          : 'none'
      }
      if (glyph) {
        glyph.style.opacity = hovering ? '1' : '0'
        glyph.style.transform = hovering
          ? 'translateY(-50%) translateX(0px)'
          : 'translateY(-50%) translateX(-3px)'
      }

      for (const corner of cornerRefs.current) {
        if (!corner) continue
        corner.style.borderWidth = hovering ? '2px' : '1.5px'
        corner.style.width = hovering ? '8px' : '6px'
        corner.style.height = hovering ? '8px' : '6px'
      }

      for (const tick of tickRefs.current) {
        if (!tick) continue
        tick.style.opacity = hovering ? '0.95' : '0.55'
      }
    }

    const setHovering = (nextHover) => {
      if (hovering === nextHover) return
      hovering = nextHover
      applyVisualState()
    }

    const setVisible = (nextVisible) => {
      if (visible === nextVisible) return
      visible = nextVisible
      applyVisualState()
    }

    const setPressed = (nextPressed) => {
      if (pressed === nextPressed) return
      pressed = nextPressed
      applyVisualState()
    }

    const tick = () => {
      const dx = targetX - currentX
      const dy = targetY - currentY

      if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
        currentX = targetX
        currentY = targetY
        rafId = null
      } else {
        currentX += dx * LERP_FACTOR
        currentY += dy * LERP_FACTOR
        rafId = window.requestAnimationFrame(tick)
      }

      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
      }
    }

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handleMouseMove = (event) => {
      targetX = event.clientX
      targetY = event.clientY

      // Snap reticle on first reveal so it never flies in from (-100, -100)
      if (!visible) {
        currentX = targetX
        currentY = targetY
        if (reticleRef.current) {
          reticleRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`
        }
        setVisible(true)
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
      }

      const target = event.target
      const isInteractive =
        target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null
      setHovering(isInteractive)

      ensureLoop()
    }

    const handleMouseDown = () => {
      setPressed(true)
    }

    const handleMouseUp = () => {
      setPressed(false)
    }

    const handleMouseLeave = () => {
      setVisible(false)
      setPressed(false)
      setHovering(false)
    }

    const handleMouseEnter = () => {
      if (targetX >= 0 && targetY >= 0) {
        setVisible(true)
      }
    }

    applyVisualState()

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mousedown', handleMouseDown, { passive: true })
    window.addEventListener('mouseup', handleMouseUp, { passive: true })
    window.addEventListener('blur', handleMouseLeave)
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      root.classList.remove('cli-cursor-active')
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('blur', handleMouseLeave)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[100] select-none overflow-hidden"
    >
      {/* Smoothly trailing bracket reticle */}
      <div
        ref={reticleRef}
        style={{ transform: 'translate3d(-100px, -100px, 0)', opacity: 0 }}
        className="absolute top-0 left-0 will-change-transform transition-opacity duration-150"
      >
        <div
          ref={frameRef}
          className="relative rounded-[2px] transition-[width,height,transform,opacity,box-shadow] duration-150 ease-out"
          style={{
            width: '28px',
            height: '28px',
            transform: 'translate(-50%, -50%) scale(1)',
          }}
        >
          {/* Corner bracket frame [   ] */}
          <span
            ref={(el) => {
              cornerRefs.current[0] = el
            }}
            className="absolute top-0 left-0 border-t-[1.5px] border-l-[1.5px] border-[#059669] transition-[width,height,border-width] duration-150 ease-out dark:border-[#10B981]"
            style={{ width: '6px', height: '6px' }}
          />
          <span
            ref={(el) => {
              cornerRefs.current[1] = el
            }}
            className="absolute top-0 right-0 border-t-[1.5px] border-r-[1.5px] border-[#059669] transition-[width,height,border-width] duration-150 ease-out dark:border-[#10B981]"
            style={{ width: '6px', height: '6px' }}
          />
          <span
            ref={(el) => {
              cornerRefs.current[2] = el
            }}
            className="absolute bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] border-[#059669] transition-[width,height,border-width] duration-150 ease-out dark:border-[#10B981]"
            style={{ width: '6px', height: '6px' }}
          />
          <span
            ref={(el) => {
              cornerRefs.current[3] = el
            }}
            className="absolute right-0 bottom-0 border-r-[1.5px] border-b-[1.5px] border-[#059669] transition-[width,height,border-width] duration-150 ease-out dark:border-[#10B981]"
            style={{ width: '6px', height: '6px' }}
          />

          {/* Tiny crosshair ticks on cardinal edges */}
          <span
            ref={(el) => {
              tickRefs.current[0] = el
            }}
            className="absolute -top-[2px] left-1/2 h-[3px] w-[1px] -translate-x-1/2 bg-[#059669] transition-opacity duration-150 dark:bg-[#10B981]"
          />
          <span
            ref={(el) => {
              tickRefs.current[1] = el
            }}
            className="absolute -bottom-[2px] left-1/2 h-[3px] w-[1px] -translate-x-1/2 bg-[#059669] transition-opacity duration-150 dark:bg-[#10B981]"
          />
          <span
            ref={(el) => {
              tickRefs.current[2] = el
            }}
            className="absolute top-1/2 -left-[2px] h-[1px] w-[3px] -translate-y-1/2 bg-[#059669] transition-opacity duration-150 dark:bg-[#10B981]"
          />
          <span
            ref={(el) => {
              tickRefs.current[3] = el
            }}
            className="absolute top-1/2 -right-[2px] h-[1px] w-[3px] -translate-y-1/2 bg-[#059669] transition-opacity duration-150 dark:bg-[#10B981]"
          />

          {/* Interactive target glyph > */}
          <span
            ref={glyphRef}
            style={{ opacity: 0, transform: 'translateY(-50%) translateX(-3px)' }}
            className="absolute top-1/2 left-[4px] font-mono text-[9px] leading-none font-bold text-[#059669] transition-[opacity,transform] duration-150 ease-out dark:text-[#10B981]"
          >
            &gt;
          </span>
        </div>
      </div>

      {/* Instantaneous precision crosshair dot */}
      <div
        ref={dotRef}
        style={{ transform: 'translate3d(-100px, -100px, 0)', opacity: 0 }}
        className="absolute top-0 left-0 will-change-transform transition-opacity duration-150"
      >
        <div className="relative -translate-x-1/2 -translate-y-1/2">
          <span className="block h-1.5 w-1.5 rounded-[1px] bg-[#059669] shadow-[0_0_6px_rgba(5,150,105,0.6)] dark:bg-[#10B981] dark:shadow-[0_0_8px_rgba(16,185,129,0.85)]" />
        </div>
      </div>
    </div>
  )
}

export default TerminalCursor
