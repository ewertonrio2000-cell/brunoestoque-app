import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"

import { Pdv } from "./pdv"

export const dynamic = "force-dynamic"

export default async function NovaVendaPage({
  searchParams,
}: {
  searchParams: Promise<{ partner?: string }>
}) {
  await requireRole(["owner", "staff"])
  const params = await searchParams
  const supabase = await createClient()

  const [{ data: products }, { data: partners }] = await Promise.all([
    supabase
      .from("products")
      .select(
        `id, name, source, partner_id, cost, partner_profit, my_profit, sale_price,
         inventory:inventory!inner ( quantity )`,
      )
      .eq("active", true)
      .order("name"),
    supabase
      .from("partners")
      .select("id, name")
      .eq("active", true)
      .order("name"),
  ])

  const normalizedProducts =
    products?.map((p) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory
      return { ...p, quantity: inv?.quantity ?? 0 }
    }) ?? []

  return (
    <Pdv
      products={normalizedProducts}
      partners={partners ?? []}
      initialPartnerId={params.partner ?? null}
    />
  )
}
