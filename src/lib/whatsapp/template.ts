import { formatBRL, formatDateTime, PAYMENT_METHOD_LABELS } from "@/lib/format"

export interface SaleTemplateVars {
  partner_name: string
  sale_number: number | string
  data_hora: Date | string
  items: Array<{ name: string; quantity: number; unit_price: number }>
  amount_due: number
  payment_method: keyof typeof PAYMENT_METHOD_LABELS
  customer_name?: string | null
  reason?: string | null
}

/**
 * Substitui variáveis no template do WhatsApp.
 *
 * Variáveis disponíveis:
 *   {partner_name}  — nome do parceiro
 *   {sale_number}   — número da venda
 *   {data_hora}     — data/hora formatada
 *   {itens}         — lista formatada de itens
 *   {amount_due}    — valor devido ao parceiro (BRL)
 *   {payment_method}— forma de pagamento
 *   {customer_name} — nome do cliente (se informado)
 *   {reason}        — motivo (apenas em devoluções)
 */
export function renderWhatsappTemplate(
  template: string,
  vars: SaleTemplateVars,
): string {
  const itensFormatted = vars.items
    .map(
      (it) =>
        `- ${it.quantity}x ${it.name} — ${formatBRL(it.unit_price)}`,
    )
    .join("\n")

  const replacements: Record<string, string> = {
    partner_name: vars.partner_name,
    sale_number: String(vars.sale_number),
    data_hora: formatDateTime(vars.data_hora),
    itens: itensFormatted,
    amount_due: formatBRL(vars.amount_due).replace("R$", "").trim(),
    payment_method: PAYMENT_METHOD_LABELS[vars.payment_method],
    customer_name: vars.customer_name ?? "—",
    reason: vars.reason ?? "—",
  }

  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (key in replacements) return replacements[key]
    return match
  })
}

/**
 * Lista as variáveis suportadas — para exibição na UI de configurações.
 */
export const SUPPORTED_TEMPLATE_VARS = [
  { key: "partner_name", description: "Nome do parceiro" },
  { key: "sale_number", description: "Número da venda" },
  { key: "data_hora", description: "Data e hora da venda" },
  { key: "itens", description: "Lista de itens da venda" },
  { key: "amount_due", description: "Valor devido ao parceiro" },
  { key: "payment_method", description: "Forma de pagamento" },
  { key: "customer_name", description: "Nome do cliente (se informado)" },
  { key: "reason", description: "Motivo (apenas em devoluções)" },
] as const
