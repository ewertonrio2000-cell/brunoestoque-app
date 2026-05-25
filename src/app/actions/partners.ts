"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import { partnerSchema, partnerUpdateSchema } from "@/lib/schemas/partner"

export async function createPartnerAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = partnerSchema.safeParse({
    name: formData.get("name"),
    contact_name: formData.get("contact_name") ?? "",
    whatsapp_phone: formData.get("whatsapp_phone"),
    email: formData.get("email") ?? "",
    notes: formData.get("notes") ?? "",
    active: formData.get("active") === "on" || formData.get("active") === "true",
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase
    .from("partners")
    .insert({
      name: parsed.data.name,
      contact_name: parsed.data.contact_name || null,
      whatsapp_phone: parsed.data.whatsapp_phone,
      email: parsed.data.email || null,
      notes: parsed.data.notes || null,
      active: parsed.data.active,
    })

  if (error) return fail(error.message)

  revalidatePath("/parceiros")
  revalidatePath("/estoque/parceiros")
  return ok(null, "Parceiro criado")
}

export async function updatePartnerAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = partnerUpdateSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    contact_name: formData.get("contact_name") ?? "",
    whatsapp_phone: formData.get("whatsapp_phone") ?? "",
    email: formData.get("email") ?? "",
    notes: formData.get("notes") ?? "",
    active: formData.get("active") === "on" || formData.get("active") === "true",
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase
    .from("partners")
    .update({
      name: parsed.data.name,
      contact_name: parsed.data.contact_name || null,
      whatsapp_phone: parsed.data.whatsapp_phone || null,
      email: parsed.data.email || null,
      notes: parsed.data.notes || null,
      active: parsed.data.active,
    })
    .eq("id", parsed.data.id)

  if (error) return fail(error.message)

  revalidatePath("/parceiros")
  revalidatePath("/estoque/parceiros")
  revalidatePath(`/estoque/parceiros/${parsed.data.id}`)
  return ok(null, "Parceiro atualizado")
}

export async function deletePartnerAction(
  partnerId: string,
): Promise<ActionResult<null>> {
  await requireRole(["owner"])

  const supabase = await createClient()
  const { error } = await supabase
    .from("partners")
    .delete()
    .eq("id", partnerId)
  if (error) {
    if (error.code === "23503") {
      return fail("Parceiro possui produtos vinculados. Desative em vez de excluir.")
    }
    return fail(error.message)
  }

  revalidatePath("/parceiros")
  return ok(null, "Parceiro excluído")
}
