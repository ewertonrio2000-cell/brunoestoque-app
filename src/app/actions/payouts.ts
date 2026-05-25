"use server"

import { revalidatePath } from "next/cache"

import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import { markPayoutPaidSchema } from "@/lib/schemas/settings"

export async function markPayoutPaidAction(input: {
  payout_id: string
  notes?: string
}): Promise<ActionResult<null>> {
  await requireRole(["owner", "staff"])

  const parsed = markPayoutPaidSchema.safeParse(input)
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.rpc("mark_payout_paid", {
    p_payout_id: parsed.data.payout_id,
    p_notes: parsed.data.notes || null,
  })

  if (error) return fail(error.message)

  revalidatePath("/financeiro/repasses")
  revalidatePath("/dashboard")
  return ok(null, "Repasse marcado como pago")
}
