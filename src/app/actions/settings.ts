"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import { appSettingsSchema } from "@/lib/schemas/settings"

export async function updateAppSettingsAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  const user = await requireRole(["owner"])

  const parsed = appSettingsSchema.safeParse({
    business_name: formData.get("business_name"),
    business_phone: formData.get("business_phone") ?? "",
    business_address: formData.get("business_address") ?? "",
    receipt_footer: formData.get("receipt_footer") ?? "",
    whatsapp_template_sale: formData.get("whatsapp_template_sale"),
    whatsapp_template_return: formData.get("whatsapp_template_return"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase
    .from("app_settings")
    .update({
      business_name: parsed.data.business_name,
      business_phone: parsed.data.business_phone || null,
      business_address: parsed.data.business_address || null,
      receipt_footer: parsed.data.receipt_footer || null,
      whatsapp_template_sale: parsed.data.whatsapp_template_sale,
      whatsapp_template_return: parsed.data.whatsapp_template_return,
      updated_by: user.id,
    })
    .eq("id", 1)

  if (error) return fail(error.message)

  revalidatePath("/configuracoes/whatsapp")
  return ok(null, "Configurações salvas")
}
