/**
 * Camada decorativa de fundo:
 * - Grid sutil de pixels via SVG pattern
 * - Sprites pixel-art espalhados nos cantos com animações leves
 *
 * Tudo é decorativo (pointer-events: none, aria-hidden). Não interfere
 * com leitura, foco ou cliques.
 */

import {
  QuestionBlock,
  RetroBolt,
  RetroCoin,
  RetroGamepad,
  RetroGhost,
  RetroHeart,
  RetroMushroom,
  RetroPipe,
  RetroStar,
  RetroSword,
} from "./retro-sprites"

type SpriteComponent = React.ComponentType<React.SVGProps<SVGSVGElement>>

interface FloatingSprite {
  Sprite: SpriteComponent
  className: string
  style?: React.CSSProperties
}

const SPRITES: FloatingSprite[] = [
  // Cantos: pequenos e baixa opacidade
  {
    Sprite: QuestionBlock,
    className:
      "fixed top-20 left-4 size-10 opacity-[0.10] dark:opacity-[0.14] animate-float",
    style: { animationDelay: "0s" },
  },
  {
    Sprite: RetroCoin,
    className:
      "fixed top-32 right-6 size-8 opacity-[0.12] dark:opacity-[0.16] animate-float-slow",
    style: { animationDelay: "0.8s" },
  },
  {
    Sprite: RetroStar,
    className:
      "fixed bottom-24 left-8 size-9 opacity-[0.10] dark:opacity-[0.16] animate-pixel-spin",
    style: { animationDelay: "0.3s" },
  },
  {
    Sprite: RetroMushroom,
    className:
      "fixed bottom-16 right-10 size-10 opacity-[0.12] dark:opacity-[0.16] animate-float",
    style: { animationDelay: "1.2s" },
  },
  // Laterais médias
  {
    Sprite: RetroGamepad,
    className:
      "fixed top-1/2 -left-2 size-12 opacity-[0.08] dark:opacity-[0.12] animate-float-slow rotate-[-15deg]",
    style: { animationDelay: "0.5s" },
  },
  {
    Sprite: RetroSword,
    className:
      "fixed top-1/3 right-2 size-12 opacity-[0.08] dark:opacity-[0.12] animate-float rotate-[20deg]",
    style: { animationDelay: "1s" },
  },
  {
    Sprite: RetroHeart,
    className:
      "fixed bottom-1/3 right-4 size-8 opacity-[0.10] dark:opacity-[0.14] animate-pulse-neon",
    style: { animationDelay: "0.2s" },
  },
  {
    Sprite: RetroGhost,
    className:
      "fixed top-2/3 left-1/4 size-10 opacity-[0.08] dark:opacity-[0.12] animate-float-slow",
    style: { animationDelay: "1.5s" },
  },
  {
    Sprite: RetroBolt,
    className:
      "fixed top-10 left-1/2 size-7 opacity-[0.10] dark:opacity-[0.14] animate-pulse-neon",
    style: { animationDelay: "0.6s" },
  },
  {
    Sprite: RetroPipe,
    className:
      "fixed bottom-8 left-1/3 size-12 opacity-[0.08] dark:opacity-[0.12] animate-float",
    style: { animationDelay: "1.8s" },
  },
]

export function RetroBackground() {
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

      {/* Sprites flutuantes */}
      {SPRITES.map(({ Sprite, className, style }, i) => (
        <Sprite key={i} className={className} style={style} />
      ))}
    </div>
  )
}
