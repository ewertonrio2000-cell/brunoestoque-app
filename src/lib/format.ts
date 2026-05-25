import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const NUMBER = new Intl.NumberFormat("pt-BR")

export function formatBRL(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return BRL.format(0)
  const num = typeof value === "string" ? Number(value) : value
  if (Number.isNaN(num)) return BRL.format(0)
  return BRL.format(num)
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "0"
  return NUMBER.format(value)
}

export function formatPercent(
  value: number | null | undefined,
  fractionDigits = 1,
): string {
  if (value === null || value === undefined) return "0%"
  return new Intl.NumberFormat("pt-BR", {
    style: "percent",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  return format(date, "dd/MM/yyyy", { locale: ptBR })
}

export function formatDateTime(
  value: string | Date | null | undefined,
): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  return format(date, "dd/MM/yyyy HH:mm", { locale: ptBR })
}

export function formatRelative(value: string | Date | null | undefined): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  return formatDistanceToNow(date, { addSuffix: true, locale: ptBR })
}

/**
 * Formata número de telefone E.164 (+5521999999999) para BR amigável.
 */
export function formatPhoneBR(phone: string | null | undefined): string {
  if (!phone) return "—"
  const digits = phone.replace(/\D/g, "")
  if (digits.length === 13 && digits.startsWith("55")) {
    const ddd = digits.slice(2, 4)
    const part1 = digits.slice(4, 9)
    const part2 = digits.slice(9, 13)
    return `+55 (${ddd}) ${part1}-${part2}`
  }
  if (digits.length === 12 && digits.startsWith("55")) {
    const ddd = digits.slice(2, 4)
    const part1 = digits.slice(4, 8)
    const part2 = digits.slice(8, 12)
    return `+55 (${ddd}) ${part1}-${part2}`
  }
  return phone
}

/**
 * Normaliza um telefone digitado em formato E.164 (+5521999999999).
 * Aceita formatos como (21) 99999-9999 ou 21999999999.
 * Retorna null se não conseguir converter.
 */
export function toE164BR(input: string | null | undefined): string | null {
  if (!input) return null
  const digits = input.replace(/\D/g, "")
  if (digits.length === 11) return `+55${digits}`
  if (digits.length === 13 && digits.startsWith("55")) return `+${digits}`
  if (digits.length === 12 && digits.startsWith("55")) return `+${digits}`
  return null
}

export const PAYMENT_METHOD_LABELS = {
  dinheiro: "Dinheiro",
  pix: "PIX",
  credito: "Crédito",
  debito: "Débito",
  outros: "Outros",
} as const

export const SALE_STATUS_LABELS = {
  concluida: "Concluída",
  cancelada: "Cancelada",
  devolvida: "Devolvida",
} as const

export const PAYOUT_STATUS_LABELS = {
  pendente: "Pendente",
  pago: "Pago",
  cancelado: "Cancelado",
} as const

export const MOVEMENT_TYPE_LABELS = {
  entrada: "Entrada",
  venda: "Venda",
  ajuste: "Ajuste",
  perda: "Perda",
  devolucao: "Devolução",
} as const

export const PRODUCT_SOURCE_LABELS = {
  own: "Próprio",
  partner: "Parceiro",
} as const

export const USER_ROLE_LABELS = {
  owner: "Proprietário",
  staff: "Funcionário",
  viewer: "Visualizador",
} as const

export const WHATSAPP_STATUS_LABELS = {
  enviado: "Enviado",
  falhou: "Falhou",
  reenviado: "Reenviado",
  pendente: "Pendente",
} as const
