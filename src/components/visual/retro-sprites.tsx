/**
 * Sprites pixel-art originais inspirados na estética 8/16-bit.
 * Sem uso de IPs registrados (Mario, Sonic, etc.).
 *
 * Todos os SVGs são desenhados em viewBox 16x16 com pixels de 1 unidade.
 * Cores via currentColor permitem reaproveitamento em qualquer paleta.
 */

import type { SVGProps } from "react"

type Props = SVGProps<SVGSVGElement>

/** Bloco dourado de surpresa — clássico de plataforma 8-bit. */
export function QuestionBlock(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      {/* moldura escura */}
      <rect x="1" y="1" width="14" height="14" fill="#7c2d12" />
      {/* corpo dourado */}
      <rect x="2" y="2" width="12" height="12" fill="#f59e0b" />
      {/* highlight superior */}
      <rect x="2" y="2" width="12" height="2" fill="#fcd34d" />
      <rect x="2" y="2" width="2" height="12" fill="#fcd34d" />
      {/* sombra inferior */}
      <rect x="12" y="4" width="2" height="10" fill="#b45309" />
      <rect x="2" y="12" width="12" height="2" fill="#b45309" />
      {/* ponto de interrogação branco */}
      <rect x="6" y="4" width="4" height="1" fill="#fff" />
      <rect x="5" y="5" width="1" height="2" fill="#fff" />
      <rect x="10" y="5" width="1" height="2" fill="#fff" />
      <rect x="9" y="7" width="1" height="1" fill="#fff" />
      <rect x="8" y="8" width="1" height="2" fill="#fff" />
      <rect x="8" y="11" width="1" height="1" fill="#fff" />
    </svg>
  )
}

/** Moeda dourada circular. */
export function RetroCoin(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="6" y="1" width="4" height="1" fill="#b45309" />
      <rect x="4" y="2" width="2" height="1" fill="#b45309" />
      <rect x="10" y="2" width="2" height="1" fill="#b45309" />
      <rect x="3" y="3" width="1" height="1" fill="#b45309" />
      <rect x="12" y="3" width="1" height="1" fill="#b45309" />
      <rect x="2" y="4" width="1" height="8" fill="#b45309" />
      <rect x="13" y="4" width="1" height="8" fill="#b45309" />
      <rect x="3" y="12" width="1" height="1" fill="#b45309" />
      <rect x="12" y="12" width="1" height="1" fill="#b45309" />
      <rect x="4" y="13" width="2" height="1" fill="#b45309" />
      <rect x="10" y="13" width="2" height="1" fill="#b45309" />
      <rect x="6" y="14" width="4" height="1" fill="#b45309" />
      {/* miolo dourado */}
      <rect x="4" y="3" width="8" height="10" fill="#f59e0b" />
      <rect x="3" y="4" width="1" height="8" fill="#f59e0b" />
      <rect x="12" y="4" width="1" height="8" fill="#f59e0b" />
      {/* brilho */}
      <rect x="5" y="4" width="1" height="6" fill="#fde68a" />
      <rect x="6" y="3" width="2" height="1" fill="#fde68a" />
      {/* sombra "$" */}
      <rect x="8" y="5" width="2" height="1" fill="#b45309" />
      <rect x="7" y="6" width="1" height="1" fill="#b45309" />
      <rect x="8" y="7" width="2" height="1" fill="#b45309" />
      <rect x="9" y="8" width="1" height="2" fill="#b45309" />
      <rect x="7" y="10" width="2" height="1" fill="#b45309" />
    </svg>
  )
}

/** Estrela 8-bit. */
export function RetroStar(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="7" y="1" width="2" height="1" fill="#facc15" />
      <rect x="6" y="2" width="4" height="1" fill="#facc15" />
      <rect x="6" y="3" width="4" height="2" fill="#facc15" />
      <rect x="1" y="5" width="14" height="2" fill="#facc15" />
      <rect x="2" y="7" width="12" height="2" fill="#facc15" />
      <rect x="3" y="9" width="10" height="1" fill="#facc15" />
      <rect x="3" y="10" width="3" height="2" fill="#facc15" />
      <rect x="6" y="10" width="4" height="1" fill="#facc15" />
      <rect x="10" y="10" width="3" height="2" fill="#facc15" />
      <rect x="2" y="12" width="3" height="2" fill="#facc15" />
      <rect x="11" y="12" width="3" height="2" fill="#facc15" />
      {/* brilhos brancos */}
      <rect x="5" y="6" width="1" height="1" fill="#fff" />
      <rect x="4" y="7" width="1" height="1" fill="#fff" />
    </svg>
  )
}

/** Cogumelo genérico pixel-art (não é "o" cogumelo registrado). */
export function RetroMushroom(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      {/* chapéu */}
      <rect x="4" y="2" width="8" height="1" fill="#7f1d1d" />
      <rect x="3" y="3" width="10" height="1" fill="#7f1d1d" />
      <rect x="2" y="4" width="12" height="1" fill="#7f1d1d" />
      <rect x="2" y="5" width="12" height="3" fill="#dc2626" />
      <rect x="1" y="6" width="1" height="2" fill="#7f1d1d" />
      <rect x="14" y="6" width="1" height="2" fill="#7f1d1d" />
      {/* manchas brancas */}
      <rect x="4" y="4" width="2" height="2" fill="#fff" />
      <rect x="10" y="4" width="2" height="2" fill="#fff" />
      <rect x="7" y="6" width="2" height="2" fill="#fff" />
      {/* base */}
      <rect x="4" y="8" width="8" height="1" fill="#fef3c7" />
      <rect x="5" y="9" width="6" height="5" fill="#fef3c7" />
      <rect x="4" y="9" width="1" height="5" fill="#92400e" />
      <rect x="11" y="9" width="1" height="5" fill="#92400e" />
      <rect x="5" y="14" width="6" height="1" fill="#92400e" />
    </svg>
  )
}

/** Coração pixel — Castlevania/Zelda vibe. */
export function RetroHeart(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="3" y="3" width="3" height="1" fill="#7f1d1d" />
      <rect x="10" y="3" width="3" height="1" fill="#7f1d1d" />
      <rect x="2" y="4" width="5" height="1" fill="#7f1d1d" />
      <rect x="9" y="4" width="5" height="1" fill="#7f1d1d" />
      <rect x="2" y="5" width="12" height="3" fill="#7f1d1d" />
      <rect x="3" y="8" width="10" height="1" fill="#7f1d1d" />
      <rect x="4" y="9" width="8" height="1" fill="#7f1d1d" />
      <rect x="5" y="10" width="6" height="1" fill="#7f1d1d" />
      <rect x="6" y="11" width="4" height="1" fill="#7f1d1d" />
      <rect x="7" y="12" width="2" height="1" fill="#7f1d1d" />
      {/* preenchimento vermelho */}
      <rect x="3" y="5" width="4" height="1" fill="#ef4444" />
      <rect x="9" y="5" width="4" height="1" fill="#ef4444" />
      <rect x="3" y="6" width="10" height="2" fill="#ef4444" />
      <rect x="4" y="8" width="8" height="1" fill="#ef4444" />
      <rect x="5" y="9" width="6" height="1" fill="#ef4444" />
      <rect x="6" y="10" width="4" height="1" fill="#ef4444" />
      <rect x="7" y="11" width="2" height="1" fill="#ef4444" />
      {/* brilho */}
      <rect x="4" y="5" width="2" height="1" fill="#fca5a5" />
      <rect x="4" y="6" width="1" height="1" fill="#fca5a5" />
    </svg>
  )
}

/** Gamepad genérico estilo 16-bit. */
export function RetroGamepad(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="1" y="6" width="14" height="6" fill="#1e3a8a" />
      <rect x="2" y="5" width="12" height="1" fill="#1e3a8a" />
      <rect x="2" y="12" width="12" height="1" fill="#1e3a8a" />
      <rect x="2" y="7" width="12" height="4" fill="#3b82f6" />
      {/* d-pad */}
      <rect x="3" y="8" width="3" height="1" fill="#1f2937" />
      <rect x="4" y="7" width="1" height="3" fill="#1f2937" />
      {/* botões A/B */}
      <rect x="10" y="7" width="2" height="2" fill="#ef4444" />
      <rect x="12" y="9" width="2" height="2" fill="#facc15" />
      {/* start/select */}
      <rect x="6" y="9" width="2" height="1" fill="#fff" />
      <rect x="6" y="10" width="2" height="1" fill="#fff" />
    </svg>
  )
}

/** Fantasma fofo estilo arcade (genérico). */
export function RetroGhost(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="4" y="2" width="8" height="1" fill="#a855f7" />
      <rect x="3" y="3" width="10" height="1" fill="#a855f7" />
      <rect x="2" y="4" width="12" height="9" fill="#a855f7" />
      {/* base ondulada */}
      <rect x="2" y="13" width="2" height="2" fill="#a855f7" />
      <rect x="6" y="13" width="2" height="2" fill="#a855f7" />
      <rect x="10" y="13" width="2" height="2" fill="#a855f7" />
      <rect x="4" y="13" width="2" height="1" fill="#a855f7" />
      <rect x="8" y="13" width="2" height="1" fill="#a855f7" />
      <rect x="12" y="13" width="2" height="1" fill="#a855f7" />
      {/* olhos */}
      <rect x="5" y="6" width="2" height="3" fill="#fff" />
      <rect x="9" y="6" width="2" height="3" fill="#fff" />
      <rect x="6" y="7" width="1" height="2" fill="#1e3a8a" />
      <rect x="10" y="7" width="1" height="2" fill="#1e3a8a" />
    </svg>
  )
}

/** Espada genérica estilo RPG. */
export function RetroSword(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      {/* lâmina */}
      <rect x="7" y="1" width="2" height="1" fill="#e5e7eb" />
      <rect x="6" y="2" width="4" height="1" fill="#e5e7eb" />
      <rect x="6" y="3" width="4" height="6" fill="#cbd5e1" />
      <rect x="7" y="2" width="1" height="7" fill="#fff" />
      <rect x="9" y="3" width="1" height="6" fill="#94a3b8" />
      {/* guarda */}
      <rect x="4" y="9" width="8" height="1" fill="#f59e0b" />
      <rect x="3" y="10" width="10" height="1" fill="#f59e0b" />
      {/* cabo */}
      <rect x="7" y="11" width="2" height="3" fill="#7c2d12" />
      <rect x="6" y="14" width="4" height="1" fill="#f59e0b" />
    </svg>
  )
}

/** Raio elétrico. */
export function RetroBolt(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="8" y="1" width="4" height="2" fill="#facc15" />
      <rect x="7" y="2" width="1" height="3" fill="#facc15" />
      <rect x="6" y="3" width="1" height="3" fill="#facc15" />
      <rect x="5" y="5" width="6" height="2" fill="#facc15" />
      <rect x="6" y="7" width="5" height="1" fill="#facc15" />
      <rect x="7" y="8" width="4" height="1" fill="#facc15" />
      <rect x="6" y="9" width="4" height="1" fill="#facc15" />
      <rect x="4" y="10" width="5" height="2" fill="#facc15" />
      <rect x="4" y="12" width="3" height="2" fill="#facc15" />
      <rect x="4" y="14" width="2" height="1" fill="#facc15" />
      {/* brilho */}
      <rect x="9" y="2" width="1" height="1" fill="#fff" />
      <rect x="5" y="11" width="1" height="1" fill="#fff" />
    </svg>
  )
}

/** Caixote de madeira — clássico de plataformas com explosivos. */
export function RetroCrate(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="1" y="1" width="14" height="14" fill="#451a03" />
      <rect x="2" y="2" width="12" height="12" fill="#a16207" />
      <rect x="2" y="2" width="1" height="12" fill="#fef3c7" />
      <rect x="6" y="2" width="1" height="12" fill="#78350f" />
      <rect x="9" y="2" width="1" height="12" fill="#78350f" />
      <rect x="13" y="2" width="1" height="12" fill="#78350f" />
      <rect x="3" y="2" width="3" height="1" fill="#fbbf24" />
      <rect x="7" y="2" width="2" height="1" fill="#fbbf24" />
      <rect x="10" y="2" width="3" height="1" fill="#fbbf24" />
      <rect x="3" y="3" width="1" height="1" fill="#78350f" />
      <rect x="12" y="3" width="1" height="1" fill="#78350f" />
      <rect x="3" y="12" width="1" height="1" fill="#78350f" />
      <rect x="12" y="12" width="1" height="1" fill="#78350f" />
      <rect x="7" y="6" width="2" height="4" fill="#dc2626" />
      <rect x="7" y="6" width="1" height="4" fill="#fca5a5" />
    </svg>
  )
}

/** Morcego pixel-art — clima de fortaleza. */
export function RetroBat(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="0" y="6" width="2" height="2" fill="#1f2937" />
      <rect x="1" y="5" width="2" height="4" fill="#1f2937" />
      <rect x="2" y="4" width="2" height="6" fill="#1f2937" />
      <rect x="3" y="5" width="2" height="4" fill="#1f2937" />
      <rect x="5" y="6" width="6" height="3" fill="#1f2937" />
      <rect x="5" y="5" width="6" height="1" fill="#1f2937" />
      <rect x="11" y="5" width="2" height="4" fill="#1f2937" />
      <rect x="12" y="4" width="2" height="6" fill="#1f2937" />
      <rect x="13" y="5" width="2" height="4" fill="#1f2937" />
      <rect x="14" y="6" width="2" height="2" fill="#1f2937" />
      <rect x="6" y="3" width="1" height="2" fill="#1f2937" />
      <rect x="9" y="3" width="1" height="2" fill="#1f2937" />
      <rect x="6" y="6" width="1" height="1" fill="#ef4444" />
      <rect x="9" y="6" width="1" height="1" fill="#ef4444" />
      <rect x="7" y="8" width="1" height="1" fill="#fff" />
      <rect x="8" y="8" width="1" height="1" fill="#fff" />
    </svg>
  )
}

/** Vela acesa — castelo sombrio. */
export function RetroCandle(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="7" y="2" width="2" height="1" fill="#fde047" />
      <rect x="6" y="3" width="4" height="1" fill="#fde047" />
      <rect x="6" y="4" width="4" height="2" fill="#facc15" />
      <rect x="7" y="6" width="2" height="1" fill="#facc15" />
      <rect x="7" y="3" width="2" height="1" fill="#f97316" />
      <rect x="7" y="4" width="2" height="2" fill="#f97316" />
      <rect x="7" y="6" width="2" height="1" fill="#dc2626" />
      <rect x="7" y="7" width="2" height="1" fill="#1f2937" />
      <rect x="6" y="8" width="4" height="5" fill="#f3f4f6" />
      <rect x="6" y="8" width="1" height="5" fill="#fff" />
      <rect x="9" y="8" width="1" height="5" fill="#9ca3af" />
      <rect x="4" y="13" width="8" height="1" fill="#a16207" />
      <rect x="5" y="14" width="6" height="1" fill="#78350f" />
    </svg>
  )
}

/** Anel dourado — colecionável de velocidade. */
export function RetroRing(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="5" y="2" width="6" height="1" fill="#854d0e" />
      <rect x="3" y="3" width="2" height="1" fill="#854d0e" />
      <rect x="11" y="3" width="2" height="1" fill="#854d0e" />
      <rect x="2" y="4" width="2" height="2" fill="#854d0e" />
      <rect x="12" y="4" width="2" height="2" fill="#854d0e" />
      <rect x="1" y="6" width="2" height="4" fill="#854d0e" />
      <rect x="13" y="6" width="2" height="4" fill="#854d0e" />
      <rect x="2" y="10" width="2" height="2" fill="#854d0e" />
      <rect x="12" y="10" width="2" height="2" fill="#854d0e" />
      <rect x="3" y="12" width="2" height="1" fill="#854d0e" />
      <rect x="11" y="12" width="2" height="1" fill="#854d0e" />
      <rect x="5" y="13" width="6" height="1" fill="#854d0e" />
      <rect x="5" y="3" width="6" height="1" fill="#facc15" />
      <rect x="4" y="4" width="2" height="2" fill="#facc15" />
      <rect x="10" y="4" width="2" height="2" fill="#facc15" />
      <rect x="3" y="6" width="2" height="4" fill="#facc15" />
      <rect x="11" y="6" width="2" height="4" fill="#facc15" />
      <rect x="4" y="10" width="2" height="2" fill="#facc15" />
      <rect x="10" y="10" width="2" height="2" fill="#facc15" />
      <rect x="5" y="12" width="6" height="1" fill="#facc15" />
      <rect x="5" y="4" width="2" height="1" fill="#fef9c3" />
      <rect x="4" y="5" width="1" height="3" fill="#fef9c3" />
    </svg>
  )
}

/** Bolsa de dinheiro — recompensa de aventura. */
export function RetroMoneyBag(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="6" y="2" width="1" height="1" fill="#78350f" />
      <rect x="9" y="2" width="1" height="1" fill="#78350f" />
      <rect x="5" y="3" width="6" height="1" fill="#78350f" />
      <rect x="3" y="4" width="10" height="2" fill="#a16207" />
      <rect x="2" y="6" width="12" height="7" fill="#a16207" />
      <rect x="3" y="13" width="10" height="1" fill="#78350f" />
      <rect x="3" y="6" width="1" height="6" fill="#facc15" />
      <rect x="4" y="6" width="1" height="2" fill="#fde047" />
      <rect x="7" y="8" width="3" height="1" fill="#fff" />
      <rect x="6" y="9" width="1" height="1" fill="#fff" />
      <rect x="7" y="10" width="3" height="1" fill="#fff" />
      <rect x="9" y="11" width="1" height="1" fill="#fff" />
      <rect x="6" y="12" width="3" height="1" fill="#fff" />
      <rect x="7" y="7" width="1" height="6" fill="#fff" />
    </svg>
  )
}

/** Alien invader 8-bit. */
export function RetroInvader(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="3" y="3" width="1" height="2" fill="#22c55e" />
      <rect x="12" y="3" width="1" height="2" fill="#22c55e" />
      <rect x="4" y="5" width="8" height="1" fill="#22c55e" />
      <rect x="2" y="6" width="12" height="3" fill="#22c55e" />
      <rect x="5" y="7" width="2" height="1" fill="#1e3a8a" />
      <rect x="9" y="7" width="2" height="1" fill="#1e3a8a" />
      <rect x="3" y="9" width="10" height="1" fill="#22c55e" />
      <rect x="2" y="10" width="2" height="1" fill="#22c55e" />
      <rect x="5" y="10" width="6" height="1" fill="#22c55e" />
      <rect x="12" y="10" width="2" height="1" fill="#22c55e" />
      <rect x="3" y="11" width="1" height="2" fill="#22c55e" />
      <rect x="5" y="11" width="1" height="2" fill="#22c55e" />
      <rect x="7" y="11" width="2" height="2" fill="#22c55e" />
      <rect x="10" y="11" width="1" height="2" fill="#22c55e" />
      <rect x="12" y="11" width="1" height="2" fill="#22c55e" />
      <rect x="4" y="13" width="1" height="1" fill="#22c55e" />
      <rect x="11" y="13" width="1" height="1" fill="#22c55e" />
    </svg>
  )
}

/** Gema/cristal — colecionável de plataformas. */
export function RetroGem(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="5" y="2" width="6" height="1" fill="#06b6d4" />
      <rect x="4" y="3" width="8" height="1" fill="#06b6d4" />
      <rect x="3" y="4" width="10" height="1" fill="#06b6d4" />
      <rect x="2" y="5" width="12" height="3" fill="#22d3ee" />
      <rect x="3" y="8" width="10" height="1" fill="#0891b2" />
      <rect x="4" y="9" width="8" height="1" fill="#0891b2" />
      <rect x="5" y="10" width="6" height="1" fill="#0e7490" />
      <rect x="6" y="11" width="4" height="1" fill="#0e7490" />
      <rect x="7" y="12" width="2" height="1" fill="#155e75" />
      <rect x="5" y="3" width="2" height="1" fill="#a5f3fc" />
      <rect x="4" y="4" width="1" height="3" fill="#a5f3fc" />
      <rect x="3" y="5" width="1" height="2" fill="#a5f3fc" />
      <rect x="5" y="2" width="1" height="1" fill="#155e75" />
      <rect x="10" y="2" width="1" height="1" fill="#155e75" />
      <rect x="4" y="3" width="1" height="1" fill="#155e75" />
      <rect x="11" y="3" width="1" height="1" fill="#155e75" />
      <rect x="3" y="4" width="1" height="1" fill="#155e75" />
      <rect x="12" y="4" width="1" height="1" fill="#155e75" />
      <rect x="2" y="5" width="1" height="3" fill="#155e75" />
      <rect x="13" y="5" width="1" height="3" fill="#155e75" />
    </svg>
  )
}

/** Chave dourada — desbloqueio em dungeons. */
export function RetroKey(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="9" y="2" width="3" height="1" fill="#78350f" />
      <rect x="8" y="3" width="1" height="1" fill="#78350f" />
      <rect x="12" y="3" width="1" height="1" fill="#78350f" />
      <rect x="7" y="4" width="1" height="3" fill="#78350f" />
      <rect x="13" y="4" width="1" height="3" fill="#78350f" />
      <rect x="8" y="7" width="1" height="1" fill="#78350f" />
      <rect x="12" y="7" width="1" height="1" fill="#78350f" />
      <rect x="9" y="8" width="3" height="1" fill="#78350f" />
      <rect x="9" y="3" width="3" height="5" fill="#facc15" />
      <rect x="8" y="4" width="1" height="3" fill="#facc15" />
      <rect x="12" y="4" width="1" height="3" fill="#facc15" />
      <rect x="10" y="5" width="1" height="1" fill="#78350f" />
      <rect x="2" y="5" width="7" height="2" fill="#facc15" />
      <rect x="2" y="5" width="7" height="1" fill="#fde68a" />
      <rect x="2" y="7" width="7" height="1" fill="#a16207" />
      <rect x="2" y="8" width="1" height="2" fill="#facc15" />
      <rect x="4" y="8" width="1" height="2" fill="#facc15" />
    </svg>
  )
}

/** Bandeira de fim de fase. */
export function RetroFlag(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="3" y="1" width="2" height="14" fill="#7c2d12" />
      <rect x="3" y="1" width="1" height="14" fill="#a16207" />
      <rect x="2" y="1" width="4" height="1" fill="#facc15" />
      <rect x="5" y="2" width="8" height="6" fill="#dc2626" />
      <rect x="13" y="2" width="1" height="6" fill="#7f1d1d" />
      <rect x="8" y="4" width="2" height="1" fill="#fde047" />
      <rect x="7" y="5" width="4" height="1" fill="#fde047" />
      <rect x="8" y="6" width="2" height="1" fill="#fde047" />
      <rect x="7" y="6" width="1" height="1" fill="#fde047" />
      <rect x="10" y="6" width="1" height="1" fill="#fde047" />
      <rect x="1" y="14" width="6" height="1" fill="#374151" />
    </svg>
  )
}

/** Mola/Spring vermelha — propulsão de plataformas. */
export function RetroSpring(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      <rect x="2" y="13" width="12" height="2" fill="#7f1d1d" />
      <rect x="2" y="13" width="12" height="1" fill="#dc2626" />
      <rect x="3" y="5" width="10" height="1" fill="#9ca3af" />
      <rect x="3" y="7" width="10" height="1" fill="#9ca3af" />
      <rect x="3" y="9" width="10" height="1" fill="#9ca3af" />
      <rect x="3" y="11" width="10" height="1" fill="#9ca3af" />
      <rect x="3" y="6" width="1" height="1" fill="#6b7280" />
      <rect x="12" y="6" width="1" height="1" fill="#6b7280" />
      <rect x="3" y="8" width="1" height="1" fill="#6b7280" />
      <rect x="12" y="8" width="1" height="1" fill="#6b7280" />
      <rect x="3" y="10" width="1" height="1" fill="#6b7280" />
      <rect x="12" y="10" width="1" height="1" fill="#6b7280" />
      <rect x="2" y="3" width="12" height="2" fill="#dc2626" />
      <rect x="2" y="3" width="12" height="1" fill="#fca5a5" />
      <rect x="7" y="1" width="2" height="1" fill="#fff" />
      <rect x="6" y="2" width="4" height="1" fill="#fff" />
    </svg>
  )
}

/** Cano verde — clássico de plataformas. */
export function RetroPipe(props: Props) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" {...props}>
      {/* topo (mais largo) */}
      <rect x="1" y="3" width="14" height="3" fill="#166534" />
      <rect x="1" y="3" width="14" height="1" fill="#22c55e" />
      <rect x="2" y="4" width="12" height="1" fill="#4ade80" />
      <rect x="1" y="6" width="14" height="1" fill="#14532d" />
      {/* corpo */}
      <rect x="3" y="7" width="10" height="8" fill="#166534" />
      <rect x="3" y="7" width="2" height="8" fill="#22c55e" />
      <rect x="4" y="7" width="1" height="8" fill="#4ade80" />
      <rect x="11" y="7" width="2" height="8" fill="#14532d" />
    </svg>
  )
}
