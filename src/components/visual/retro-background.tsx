"use client"

/**
 * Camada decorativa de fundo:
 * - Grid sutil de pixels via SVG pattern
 * - 20 sprites pixel-art espalhados com animações leves
 * - Parallax suave: sprites reagem à posição do mouse (efeito de profundidade)
 *
 * Tudo é decorativo (pointer-events: none, aria-hidden). Não interfere
 * com leitura, foco ou cliques.
 */

import { useEffect, useRef, useState } from "react"

import {
  QuestionBlock,
  RetroBat,
  RetroBolt,
  RetroCandle,
  RetroCoin,
  RetroCrate,
  RetroFlag,
  RetroGamepad,
  RetroGem,
  RetroGhost,
  RetroHeart,
  RetroInvader,
  RetroKey,
  RetroMoneyBag,
  RetroMushroom,
  RetroPipe,
  RetroRing,
  RetroSpring,
  RetroStar,
  RetroSword,
} from "./retro-sprites"

type SpriteComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>

interface FloatingSprite {
  Sprite: SpriteComponent
  className: string
  /** Profundidade do parallax: 0 = parado, 1 = move muito. */
  depth: number
  style?: React.CSSProperties
}

const SPRITES: FloatingSprite[] = [
  // ===== Topo =====
  { Sprite: QuestionBlock, depth: 0.6, className: "fixed top-20 left-4 size-10 opacity-[0.12] dark:opacity-[0.18] animate-float" },
  { Sprite: RetroCoin,     depth: 0.4, className: "fixed top-32 right-6 size-8 opacity-[0.14] dark:opacity-[0.18] animate-float-slow", style: { animationDelay: "0.8s" } },
  { Sprite: RetroBolt,     depth: 0.5, className: "fixed top-10 left-1/2 size-7 opacity-[0.12] dark:opacity-[0.16] animate-pulse-neon", style: { animationDelay: "0.6s" } },
  { Sprite: RetroGem,      depth: 0.3, className: "fixed top-1/4 right-1/4 size-9 opacity-[0.10] dark:opacity-[0.14] animate-pulse-neon", style: { animationDelay: "1.6s" } },
  { Sprite: RetroBat,      depth: 0.8, className: "fixed top-16 right-1/3 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float", style: { animationDelay: "1.1s" } },

  // ===== Laterais =====
  { Sprite: RetroGamepad,  depth: 0.4, className: "fixed top-1/2 -left-2 size-12 opacity-[0.10] dark:opacity-[0.14] animate-float-slow rotate-[-15deg]", style: { animationDelay: "0.5s" } },
  { Sprite: RetroSword,    depth: 0.6, className: "fixed top-1/3 right-2 size-12 opacity-[0.10] dark:opacity-[0.14] animate-float rotate-[20deg]", style: { animationDelay: "1s" } },
  { Sprite: RetroCandle,   depth: 0.2, className: "fixed top-1/3 left-6 size-11 opacity-[0.10] dark:opacity-[0.14] animate-pulse-neon", style: { animationDelay: "0.4s" } },
  { Sprite: RetroKey,      depth: 0.5, className: "fixed top-2/3 right-8 size-10 opacity-[0.12] dark:opacity-[0.16] animate-float rotate-[12deg]", style: { animationDelay: "1.4s" } },
  { Sprite: RetroHeart,    depth: 0.3, className: "fixed bottom-1/3 right-4 size-8 opacity-[0.12] dark:opacity-[0.16] animate-pulse-neon", style: { animationDelay: "0.2s" } },
  { Sprite: RetroRing,     depth: 0.7, className: "fixed bottom-1/2 left-1/4 size-9 opacity-[0.10] dark:opacity-[0.14] animate-pixel-spin", style: { animationDelay: "0.9s" } },
  { Sprite: RetroInvader,  depth: 0.6, className: "fixed top-1/2 right-1/4 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float-slow", style: { animationDelay: "1.3s" } },

  // ===== Base =====
  { Sprite: RetroStar,     depth: 0.5, className: "fixed bottom-24 left-8 size-9 opacity-[0.12] dark:opacity-[0.18] animate-pixel-spin", style: { animationDelay: "0.3s" } },
  { Sprite: RetroMushroom, depth: 0.4, className: "fixed bottom-16 right-10 size-10 opacity-[0.14] dark:opacity-[0.18] animate-float", style: { animationDelay: "1.2s" } },
  { Sprite: RetroGhost,    depth: 0.7, className: "fixed top-2/3 left-1/4 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float-slow", style: { animationDelay: "1.5s" } },
  { Sprite: RetroCrate,    depth: 0.3, className: "fixed bottom-32 left-1/2 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float-slow", style: { animationDelay: "1.7s" } },
  { Sprite: RetroPipe,     depth: 0.2, className: "fixed bottom-8 left-1/3 size-12 opacity-[0.10] dark:opacity-[0.14] animate-float", style: { animationDelay: "1.8s" } },
  { Sprite: RetroMoneyBag, depth: 0.5, className: "fixed bottom-20 right-1/3 size-9 opacity-[0.12] dark:opacity-[0.16] animate-float", style: { animationDelay: "2.1s" } },
  { Sprite: RetroSpring,   depth: 0.6, className: "fixed bottom-1/4 left-12 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float-slow", style: { animationDelay: "0.7s" } },
  { Sprite: RetroFlag,     depth: 0.4, className: "fixed bottom-12 right-1/4 size-10 opacity-[0.12] dark:opacity-[0.16] animate-float", style: { animationDelay: "1.0s" } },
]

const PARALLAX_INTENSITY = 12 // px máximos de deslocamento

export function RetroBackground() {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)
  const targetRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const coarse = window.matchMedia("(pointer: coarse)").matches
    if (reduce || coarse) return

    function onMove(e: MouseEvent) {
      targetRef.current = {
        x: e.clientX / window.innerWidth - 0.5,
        y: e.clientY / window.innerHeight - 0.5,
      }
    }

    function tick() {
      setOffset((curr) => ({
        x: curr.x + (targetRef.current.x - curr.x) * 0.06,
        y: curr.y + (targetRef.current.y - curr.y) * 0.06,
      }))
      rafRef.current = requestAnimationFrame(tick)
    }

    window.addEventListener("mousemove", onMove, { passive: true })
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener("mousemove", onMove)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Grid de pixels sutil em SVG */}
      <svg
        className="absolute inset-0 size-full opacity-[0.025] dark:opacity-[0.04]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="pixel-grid"
            x="0"
            y="0"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <rect width="1" height="1" x="0" y="0" fill="currentColor" />
            <rect width="1" height="1" x="12" y="12" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pixel-grid)" />
      </svg>

      {/* Sprites flutuantes com parallax */}
      {SPRITES.map(({ Sprite, className, depth, style }, i) => {
        const px = offset.x * PARALLAX_INTENSITY * depth
        const py = offset.y * PARALLAX_INTENSITY * depth
        return (
          <Sprite
            key={i}
            className={className}
            style={{
              ...style,
              translate: `${px}px ${py}px`,
            }}
          />
        )
      })}
    </div>
  )
}
