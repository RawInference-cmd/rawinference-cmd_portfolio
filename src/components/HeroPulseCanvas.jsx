import { useEffect, useRef } from 'react'

const GLYPHS = ['0', '1', '0', '1', 'A', 'B', 'C', 'D', 'E', 'F', '>']
const NODE_COUNT = 22
const MAX_DPR = 2
const MONO_FONT =
  '500 10.5px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

function rand(min, max) {
  return min + Math.random() * (max - min)
}

function pickGlyph() {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
}

function createStreams(width, height) {
  const count = Math.min(20, Math.max(6, Math.floor(width / 64)))
  const laneWidth = width / count
  const streams = []

  for (let i = 0; i < count; i += 1) {
    const length = Math.floor(rand(5, 10))
    const charStep = rand(14, 17)
    const chars = Array.from({ length }, () => pickGlyph())

    streams.push({
      x: i * laneWidth + rand(laneWidth * 0.18, laneWidth * 0.82),
      y: rand(-height * 0.25, height + length * charStep * 0.4),
      speed: rand(18, 42),
      length,
      charStep,
      chars,
      mutateTimer: rand(0.18, 0.7),
      alphaScale: rand(0.55, 1),
    })
  }

  return streams
}

function createNodes(width, height) {
  const nodes = []
  for (let i = 0; i < NODE_COUNT; i += 1) {
    const angle = rand(0, Math.PI * 2)
    const speed = rand(6, 16)
    nodes.push({
      x: rand(16, Math.max(24, width - 16)),
      y: rand(16, Math.max(24, height - 16)),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      ox: 0,
      oy: 0,
      phase: rand(0, Math.PI * 2),
      radius: rand(1.3, 2.3),
      waveAmp: rand(4, 10),
      isAccent: i % 5 === 0,
    })
  }
  return nodes
}

function getPalette(isDark) {
  if (isDark) {
    return {
      primary: '16, 185, 129',
      head: '110, 231, 183',
      accent: '34, 211, 238',
      rainAlpha: 0.19,
      nodeAlpha: 0.36,
      lineAlpha: 0.14,
      cursorLineAlpha: 0.2,
      scanPeak: 0.065,
      scanEdge: 0.13,
      glowAlpha: 0.08,
    }
  }
  return {
    primary: '5, 150, 105',
    head: '4, 120, 87',
    accent: '13, 148, 136',
    rainAlpha: 0.12,
    nodeAlpha: 0.26,
    lineAlpha: 0.1,
    cursorLineAlpha: 0.14,
    scanPeak: 0.045,
    scanEdge: 0.09,
    glowAlpha: 0.055,
  }
}

export function HeroPulseCanvas({ isDark = true, className = '' }) {
  const canvasRef = useRef(null)
  const isDarkRef = useRef(isDark)
  const redrawRef = useRef(null)

  useEffect(() => {
    isDarkRef.current = isDark
    if (redrawRef.current) {
      redrawRef.current()
    }
  }, [isDark])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    const parent = canvas.parentElement || canvas
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion = mediaQuery.matches

    let width = 0
    let height = 0
    let streams = []
    let nodes = []
    let rafId = null
    let lastTime = 0
    let elapsed = 0
    let scanProgress = 0.28

    const pointer = {
      x: 0,
      y: 0,
      active: false,
    }

    const computePositions = () => {
      const positions = new Array(nodes.length)
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        const waveY =
          Math.sin(node.x * 0.011 + elapsed * 0.9 + node.phase) * node.waveAmp
        positions[i] = {
          x: node.x + node.ox,
          y: node.y + node.oy + waveY,
        }
      }
      return positions
    }

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return

      const palette = getPalette(isDarkRef.current)
      ctx.clearRect(0, 0, width, height)

      // Layer 1: Subtle binary/hex micro-rain
      ctx.save()
      ctx.font = MONO_FONT
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      for (let i = 0; i < streams.length; i += 1) {
        const stream = streams[i]
        for (let j = 0; j < stream.length; j += 1) {
          const gy = stream.y - j * stream.charStep
          if (gy < -16 || gy > height + 16) continue

          const fade = 1 - j / stream.length
          const alpha = palette.rainAlpha * stream.alphaScale * fade * fade
          if (alpha < 0.01) continue

          const color = j === 0 ? palette.head : palette.primary
          ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`
          ctx.fillText(stream.chars[j], stream.x, gy)
        }
      }
      ctx.restore()

      // Subtle cursor radial aura inside the parent Hero container
      if (pointer.active && !prefersReducedMotion) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          170,
        )
        aura.addColorStop(0, `rgba(${palette.primary}, ${palette.glowAlpha})`)
        aura.addColorStop(1, `rgba(${palette.primary}, 0)`)
        ctx.fillStyle = aura
        ctx.fillRect(
          Math.max(0, pointer.x - 170),
          Math.max(0, pointer.y - 170),
          340,
          340,
        )
      }

      // Layer 2: Neural-node wave mesh
      const positions = computePositions()
      const linkDist = Math.min(168, Math.max(108, Math.min(width, height) * 0.38))
      const linkDistSq = linkDist * linkDist

      ctx.save()
      ctx.lineWidth = 0.7

      for (let i = 0; i < nodes.length; i += 1) {
        const a = positions[i]
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = positions[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distSq = dx * dx + dy * dy
          if (distSq > linkDistSq) continue

          const dist = Math.sqrt(distSq)
          const t = 1 - dist / linkDist
          let alpha = palette.lineAlpha * t * t

          if (pointer.active) {
            const mx = (a.x + b.x) * 0.5 - pointer.x
            const my = (a.y + b.y) * 0.5 - pointer.y
            const mDist = Math.hypot(mx, my)
            if (mDist < 150) {
              alpha += (1 - mDist / 150) * 0.08 * t
            }
          }

          if (alpha < 0.008) continue
          ctx.strokeStyle = `rgba(${palette.primary}, ${alpha.toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()
        }
      }

      if (pointer.active && !prefersReducedMotion) {
        const cursorRange = 135
        const cursorRangeSq = cursorRange * cursorRange
        for (let i = 0; i < nodes.length; i += 1) {
          const p = positions[i]
          const dx = p.x - pointer.x
          const dy = p.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq > cursorRangeSq) continue

          const t = 1 - Math.sqrt(distSq) / cursorRange
          ctx.strokeStyle = `rgba(${palette.accent}, ${(
            palette.cursorLineAlpha *
            t *
            t
          ).toFixed(3)})`
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        const p = positions[i]
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * 2 + node.phase)
        const alpha = palette.nodeAlpha * pulse
        const color = node.isAccent ? palette.accent : palette.primary

        ctx.fillStyle = `rgba(${color}, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, node.radius, 0, Math.PI * 2)
        ctx.fill()

        if (node.isAccent) {
          ctx.strokeStyle = `rgba(${color}, ${(alpha * 0.45).toFixed(3)})`
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.arc(p.x, p.y, node.radius + 3.2 * pulse, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      ctx.restore()

      // Layer 3: Subtle pulsing horizontal scan wave
      const bandHeight = Math.min(110, Math.max(64, height * 0.2))
      const scanY = -bandHeight + scanProgress * (height + bandHeight * 2)
      const wavePulse = 0.72 + 0.28 * Math.sin(elapsed * 1.4)

      const scanGrad = ctx.createLinearGradient(0, scanY - bandHeight, 0, scanY)
      scanGrad.addColorStop(0, `rgba(${palette.primary}, 0)`)
      scanGrad.addColorStop(
        0.72,
        `rgba(${palette.primary}, ${(palette.scanPeak * 0.45 * wavePulse).toFixed(4)})`,
      )
      scanGrad.addColorStop(
        0.96,
        `rgba(${palette.primary}, ${(palette.scanPeak * wavePulse).toFixed(4)})`,
      )
      scanGrad.addColorStop(1, `rgba(${palette.primary}, 0)`)

      ctx.fillStyle = scanGrad
      ctx.fillRect(0, scanY - bandHeight, width, bandHeight)

      if (scanY >= 0 && scanY <= height) {
        const edgeGrad = ctx.createLinearGradient(0, 0, width, 0)
        edgeGrad.addColorStop(0, `rgba(${palette.head}, 0)`)
        edgeGrad.addColorStop(
          0.25,
          `rgba(${palette.head}, ${(palette.scanEdge * wavePulse).toFixed(3)})`,
        )
        edgeGrad.addColorStop(
          0.5,
          `rgba(${palette.accent}, ${(palette.scanEdge * 0.9 * wavePulse).toFixed(3)})`,
        )
        edgeGrad.addColorStop(
          0.75,
          `rgba(${palette.head}, ${(palette.scanEdge * wavePulse).toFixed(3)})`,
        )
        edgeGrad.addColorStop(1, `rgba(${palette.head}, 0)`)

        ctx.fillStyle = edgeGrad
        ctx.fillRect(0, scanY - 1, width, 1)
      }
    }

    const updateSimulation = (dt) => {
      elapsed += dt

      // Advance micro-rain streams
      for (let i = 0; i < streams.length; i += 1) {
        const stream = streams[i]
        stream.y += stream.speed * dt
        stream.mutateTimer -= dt
        if (stream.mutateTimer <= 0) {
          const idx = Math.floor(Math.random() * stream.chars.length)
          stream.chars[idx] = pickGlyph()
          stream.mutateTimer = rand(0.18, 0.75)
        }
        if (stream.y - stream.length * stream.charStep > height + 18) {
          stream.y = -rand(16, 120)
          stream.speed = rand(18, 42)
        }
      }

      // Advance neural nodes + gentle mouse interaction
      const pad = 12
      const interactRadius = 150
      const damping = Math.min(1, dt * 6)

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i]
        node.x += node.vx * dt
        node.y += node.vy * dt

        if (node.x < pad) {
          node.x = pad
          node.vx = Math.abs(node.vx)
        } else if (node.x > width - pad) {
          node.x = Math.max(pad, width - pad)
          node.vx = -Math.abs(node.vx)
        }

        if (node.y < pad) {
          node.y = pad
          node.vy = Math.abs(node.vy)
        } else if (node.y > height - pad) {
          node.y = Math.max(pad, height - pad)
          node.vy = -Math.abs(node.vy)
        }

        let targetOx = 0
        let targetOy = 0
        if (pointer.active) {
          const dx = node.x - pointer.x
          const dy = node.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist > 0.001 && dist < interactRadius) {
            const push = (1 - dist / interactRadius) * 18
            targetOx = (dx / dist) * push
            targetOy = (dy / dist) * push
          }
        }
        node.ox += (targetOx - node.ox) * damping
        node.oy += (targetOy - node.oy) * damping
      }

      // Advance subtle scan wave (~9.5s loop)
      scanProgress = (scanProgress + dt * 0.105) % 1
    }

    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const nextWidth = Math.max(0, Math.round(rect.width))
      const nextHeight = Math.max(0, Math.round(rect.height))
      if (nextWidth === 0 || nextHeight === 0) return

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const sizeChanged = nextWidth !== width || nextHeight !== height

      width = nextWidth
      height = nextHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (sizeChanged || streams.length === 0 || nodes.length === 0) {
        streams = createStreams(width, height)
        nodes = createNodes(width, height)
      }

      drawFrame()
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const tick = (now) => {
      if (prefersReducedMotion) {
        stopLoop()
        return
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016
      lastTime = now
      updateSimulation(dt)
      drawFrame()
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      stopLoop()
      if (prefersReducedMotion) {
        drawFrame()
        return
      }
      lastTime = 0
      rafId = window.requestAnimationFrame(tick)
    }

    const handlePointerMove = (event) => {
      if (prefersReducedMotion) return
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }

    const handlePointerLeave = () => {
      pointer.active = false
    }

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches
      if (prefersReducedMotion) {
        pointer.active = false
        stopLoop()
        drawFrame()
      } else {
        startLoop()
      }
    }

    redrawRef.current = drawFrame

    const resizeObserver = new ResizeObserver(() => {
      resize()
    })
    resizeObserver.observe(parent)

    parent.addEventListener('pointermove', handlePointerMove, { passive: true })
    parent.addEventListener('pointerleave', handlePointerLeave, { passive: true })
    mediaQuery.addEventListener('change', handleMotionChange)

    resize()
    startLoop()

    return () => {
      redrawRef.current = null
      stopLoop()
      resizeObserver.disconnect()
      parent.removeEventListener('pointermove', handlePointerMove)
      parent.removeEventListener('pointerleave', handlePointerLeave)
      mediaQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`no-print pointer-events-none absolute inset-0 h-full w-full ${className}`.trim()}
    />
  )
}

export default HeroPulseCanvas
