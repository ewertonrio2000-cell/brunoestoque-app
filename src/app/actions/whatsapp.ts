"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, type ActionResult } from "@/lib/action-result"
import {
  getWhatsAppProvider,
  renderWhatsappTemplate,
} from "@/lib/whatsapp"

/**
 * Renderiza, envia e atualiza o status de uma notificação WhatsApp.
 *
 * mode='sale'   -> usa whatsapp_template_sale e amount_due do payout
 * mode='return' -> usa whatsapp_template_return e o motivo da devolução
 */
export async function sendSaleNotificationAction(
  notificationId: string,
  mode: "sale" | "return" = "sale",
): Promise<ActionResult<{ messageId?: string }>> {
  await requireRole(["owner", "staff"])

  const supabase = await createClient()

  // Carrega notificação + venda + itens + parceiro + payout
  const { data: notif, error: notifErr } = await supabase
    .from("whatsapp_notifications")
    .select(
      `
      id, partner_id, sale_id, phone, status,
      partner:partners (id, name, whatsapp_phone),
      sale:sales (
        id, sale_number, payment_method, total, status, customer_name, notes,
        created_at, channel, partner_id,
        sale_items (
          id, quantity, unit_price, unit_cost, unit_partner_profit,
          product:products ( id, name )
        ),
        partner_payouts ( amount_due, status )
      )
      `,
    )
    .eq("id", notificationId)
    .single()

  if (notifErr || !notif) return fail(notifErr?.message ?? "Notificação não encontrada")

  const partner = Array.isArray(notif.partner) ? notif.partner[0] : notif.partner
  const sale = Array.isArray(notif.sale) ? notif.sale[0] : notif.sale
  if (!partner || !sale) return fail("Dados incompletos para enviar")

  if (!partner.whatsapp_phone) {
    await supabase
      .from("whatsapp_notifications")
      .update({
        status: "falhou",
        error_message: "Parceiro sem WhatsApp cadastrado",
      })
      .eq("id", notificationId)
    return fail("Parceiro sem WhatsApp cadastrado")
  }

  // Carrega template ativo
  const { data: settings } = await supabase
    .from("app_settings")
    .select("whatsapp_template_sale, whatsapp_template_return")
    .eq("id", 1)
    .single()

  const template =
    mode === "return"
      ? settings?.whatsapp_template_return ?? ""
      : settings?.whatsapp_template_sale ?? ""

  const payout = Array.isArray(sale.partner_payouts)
    ? sale.partner_payouts[0]
    : sale.partner_payouts
  const amountDue = payout?.amount_due ?? 0

  // Extrai motivo das notes (no caso de devolução, foi anotado pelo revert_sale)
  let reason: string | null = null
  if (mode === "return" && sale.notes) {
    const m = sale.notes.match(/(?:DEVOLVIDA|CANCELADA): (.+)$/m)
    reason = m ? m[1].trim() : null
  }

  const message = renderWhatsappTemplate(template, {
    partner_name: partner.name,
    sale_number: sale.sale_number,
    data_hora: sale.created_at,
    items: (sale.sale_items ?? []).map(
      (it: {
        quantity: number
        unit_price: number
        product: { name: string } | { name: string }[] | null
      }) => {
        const prod = Array.isArray(it.product) ? it.product[0] : it.product
        return {
          name: prod?.name ?? "Produto",
          quantity: it.quantity,
          unit_price: it.unit_price,
        }
      },
    ),
    amount_due: Number(amountDue),
    payment_method: sale.payment_method,
    customer_name: sale.customer_name,
    reason,
  })

  const provider = getWhatsAppProvider()
  const result = await provider.send({
    to: partner.whatsapp_phone,
    message,
  })

  await supabase
    .from("whatsapp_notifications")
    .update({
      phone: partner.whatsapp_phone,
      message,
      provider: provider.name,
      provider_message_id: result.messageId ?? null,
      provider_response: result.rawResponse
        ? JSON.parse(JSON.stringify(result.rawResponse))
        : null,
      status: result.success
        ? notif.status === "pendente"
          ? "enviado"
          : "reenviado"
        : "falhou",
      error_message: result.success ? null : result.error,
      attempt_count: notif.status === "pendente" ? 1 : undefined,
      sent_at: result.success ? new Date().toISOString() : null,
    })
    .eq("id", notificationId)

  revalidatePath(`/vendas/${notif.sale_id}`)

  if (!result.success) return fail(result.error ?? "Falha ao enviar WhatsApp")
  return ok({ messageId: result.messageId }, "WhatsApp enviado")
}

export async function resendNotificationAction(
  notificationId: string,
): Promise<ActionResult<{ messageId?: string }>> {
  return sendSaleNotificationAction(notificationId, "sale")
}
