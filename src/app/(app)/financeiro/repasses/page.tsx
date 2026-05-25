import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"

import { PayoutsList } from "./payouts-list"

export const dynamic = "force-dynamic"

export default async function RepassesPage() {
  await requireUser()
  const supabase = await createClient()

  const { data: payouts } = await supabase
    .from("partner_payouts")
    .select(
      `id, amount_due, status, paid_at, created_at,
       partner:partners ( id, name, whatsapp_phone ),
       sale:sales ( id, sale_number, created_at, total, status )`,
    )
    .order("created_at", { ascending: false })
    .limit(200)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Repasses</h1>
        <p className="text-muted-foreground text-sm">
          Valores devidos aos parceiros pelas vendas de produtos consignados.
        </p>
      </div>

      <PayoutsList payouts={payouts ?? []} />
    </div>
  )
}
