import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { ProductsList } from "./products-list"

export default async function ProdutosPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const [{ data: products }, { data: partners }] = await Promise.all([
    supabase
      .from("products")
      .select(
        `*, partner:partners ( id, name ), inventory:inventory!inner ( quantity )`,
      )
      .order("name"),
    supabase.from("partners").select("id, name").eq("active", true).order("name"),
  ])

  const normalized =
    products?.map((p) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory
      const partner = Array.isArray(p.partner) ? p.partner[0] : p.partner
      return {
        ...p,
        quantity: inv?.quantity ?? 0,
        partner_name: partner?.name ?? null,
      }
    }) ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Produtos</h1>
        <p className="text-muted-foreground text-sm">
          Catálogo unificado — próprios e de parceiros.
        </p>
      </div>

      <ProductsList
        products={normalized}
        partners={partners ?? []}
        role={user.profile.role}
      />
    </div>
  )
}
