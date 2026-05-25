"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import { saleSchema, revertSaleSchema } from "@/lib/schemas/sale"
import { sendSaleNotificationAction } from "./whatsapp"

export interface CreateSaleSuccess {
  sale_id: string
  sale_number: number
  notification_id: string | null
}

export async function createSaleAction(input: {
  channel: "proprio" | "parceiro"
  partner_id?: string | null
  customer_name?: string | null
  payment_method: "dinheiro" | "pix" | "credito" | "debito" | "outros"
  discount?: number
  notes?: string | null
  items: Array<{ product_id: string; quantity: number }>
}): Promise<ActionResult<CreateSaleSuccess>> {
  await requireRole(["owner", "staff"])

  const parsed = saleSchema.safeParse(input)
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("create_sale", {
    p_channel: parsed.data.channel,
    p_partner_id:
      parsed.data.channel === "parceiro" ? parsed.data.partner_id : null,
    p_customer_name: parsed.data.customer_name || null,
    p_payment_method: parsed.data.payment_method,
    p_discount: parsed.data.discount ?? 0,
    p_notes: parsed.data.notes || null,
    p_items: parsed.data.items,
  })

  if (error) return fail(error.message)
  if (!data || data.length === 0) return fail("Resposta vazia do servidor")

  const row = data[0]

  // Dispara WhatsApp em fire-and-forget (não bloqueia a UI).
  if (parsed.data.channel === "parceiro" && row.notification_id) {
    sendSaleNotificationAction(row.notification_id).catch((err) => {
      console.error("[sales] falha ao notificar parceiro:", err)
    })
  }

  revalidatePath("/vendas")
  revalidatePath("/dashboard")
  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros")
  revalidatePath("/financeiro/repasses")

  return ok(
    {
      sale_id: row.sale_id,
      sale_number: Number(row.sale_number),
      notification_id: row.notification_id,
    },
    `Venda #${row.sale_number} registrada`,
  )
}

export async function revertSaleAction(input: {
  sale_id: string
  reason: string
  as_cancellation?: boolean
}): Promise<ActionResult<{ notification_id: string | null }>> {
  await requireRole(["owner", "staff"])

  const parsed = revertSaleSchema.safeParse(input)
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { data, error } = await supabase.rpc("revert_sale", {
    p_sale_id: parsed.data.sale_id,
    p_reason: parsed.data.reason,
    p_as_cancellation: parsed.data.as_cancellation,
  })

  if (error) return fail(error.message)

  const notificationId = data?.[0]?.notification_id ?? null
  if (notificationId) {
    sendSaleNotificationAction(notificationId, "return").catch((err) => {
      console.error("[sales] falha ao notificar devolução:", err)
    })
  }

  revalidatePath("/vendas")
  revalidatePath(`/vendas/${parsed.data.sale_id}`)
  revalidatePath("/dashboard")
  revalidatePath("/estoque/proprio")
  revalidatePath("/estoque/parceiros")
  revalidatePath("/financeiro/repasses")

  return ok(
    { notification_id: notificationId },
    parsed.data.as_cancellation ? "Venda cancelada" : "Venda devolvida",
  )
}
