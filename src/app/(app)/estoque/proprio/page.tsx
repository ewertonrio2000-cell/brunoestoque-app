import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { OwnStockTable } from "./own-stock-table"

export default async function EstoqueProprioPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const { data } = await supabase
    .from("products")
    .select(
      `id, name, category, cost, sale_price, partner_profit, my_profit, active, inventory:inventory!inner ( quantity )`,
    )
    .eq("source", "own")
    .order("name")

  const rows =
    data?.map((p) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory
      return { ...p, quantity: inv?.quantity ?? 0 }
    }) ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Estoque próprio</h1>
        <p className="text-muted-foreground text-sm">
          Produtos que são meus. Cada movimentação é registrada no histórico.
        </p>
      </div>

      <OwnStockTable rows={rows} role={user.profile.role} />
    </div>
  )
}
