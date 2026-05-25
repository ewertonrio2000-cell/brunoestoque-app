"use client"

import { useEffect, useRef, useState } from "react"

interface Particle {
  id: number
  x: number
  y: number
  color: string
  size: number
  born: number
  opacity: number
  scale: number
}

const COLORS = [
  "#f59e0b", // gold (moeda)
  "#ef4444", // red (cogumelo)
  "#22c55e", // green (cano)
  "#3b82f6", // blue (gamepad)
  "#a855f7", // purple (fantasma)
  "#facc15", // yellow (estrela)
]

const LIFETIME_MS = 700
const MIN_DELAY_MS = 28 // throttle: no máx ~36 partículas/s

/**
 * Trail de pixels coloridos seguindo o cursor.
 * - Disabled em touch (sem mouse).
 * - Respeita prefers-reduced-motion.
 * - Throttle pra não emitir mais de 1 partícula a cada 28ms.
 *
 * Opacity/scale são calculados dentro do RAF tick (puro no render).
 */
export function CursorTrail() {
  const [particles, setParticles] = useState<Particle[]>([])
  const idRef = useRef(0)
  const lastEmitRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const coarse = window.matchMedia("(pointer: coarse)").matches
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(!reduce && !coarse)
  }, [])

  useEffect(() => {
    if (!enabled) return

    function onMove(e: MouseEvent) {
      const now = performance.now()
      if (now - lastEmitRef.current < MIN_DELAY_MS) return
      lastEmitRef.current = now

      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const size = 4 + Math.floor(Math.random() * 5)

      setParticles((curr) => {
        const next: Particle[] = [
          ...curr,
          {
            id: idRef.current++,
            x: e.clientX + (Math.random() * 8 - 4),
            y: e.clientY + (Math.random() * 8 - 4),
            color,
            size,
            born: now,
            opacity: 1,
            scale: 1,
          },
        ]
        if (next.length > 24) next.shift()
        return next
      })
    }

    function tick() {
      const now = performance.now()
      setParticles((curr) => {
        const alive: Particle[] = []
        for (const p of curr) {
          const age = (now - p.born) / LIFETIME_MS
          if (age >= 1) continue
          alive.push({ ...p, opacity: 1 - age, scale: 1 - age * 0.4 })
        }
        return alive
      })
      rafRef.current = requestAnimationFrame(tick)
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener("mousemove", onMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            position: "absolute",
            left: p.x - p.size / 2,
            top: p.y - p.size / 2,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.opacity,
            transform: `scale(${p.scale})`,
            boxShadow: `0 0 ${p.size * 1.2}px ${p.color}`,
            borderRadius: 1,
            willChange: "transform, opacity",
          }}
        />
      ))}
    </div>
  )
}
