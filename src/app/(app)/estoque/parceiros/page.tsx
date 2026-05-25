import Link from "next/link"
import { ArrowRight, Building2, Package } from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { formatBRL, formatPhoneBR } from "@/lib/format"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"

export default async function EstoqueParceirosPage() {
  await requireUser()
  const supabase = await createClient()

  const { data: partners } = await supabase
    .from("partners")
    .select(
      `id, name, contact_name, whatsapp_phone, active,
       products!products_partner_id_fkey (
         id, active, sale_price,
         inventory:inventory!inner ( quantity )
       )`,
    )
    .order("name")

  const cards = (partners ?? []).map((p) => {
    const products = (p.products ?? []) as Array<{
      id: string
      active: boolean
      sale_price: number
      inventory: { quantity: number }[] | { quantity: number }
    }>
    let itemsCount = 0
    let totalValue = 0
    let lowStock = 0
    for (const prod of products) {
      if (!prod.active) continue
      itemsCount++
      const inv = Array.isArray(prod.inventory) ? prod.inventory[0] : prod.inventory
      const qty = inv?.quantity ?? 0
      totalValue += Number(prod.sale_price) * qty
      if (qty <= LOW_STOCK_THRESHOLD) lowStock++
    }
    return { ...p, itemsCount, totalValue, lowStock }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Estoque de parceiros</h1>
        <p className="text-muted-foreground text-sm">
          Cada parceiro tem sua própria janela com produtos consignados e
          financeiro de 3 camadas.
        </p>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground flex flex-col items-center gap-3 py-12 text-sm">
            <Building2 className="size-8" />
            Nenhum parceiro cadastrado ainda.{" "}
            <Link
              href="/parceiros"
              className="text-primary hover:underline"
            >
              Cadastrar parceiro
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((p) => (
            <Card
              key={p.id}
              className="hover:border-primary/50 transition-colors"
            >
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <CardTitle className="truncate">{p.name}</CardTitle>
                  <CardDescription className="truncate">
                    {p.contact_name && `${p.contact_name} — `}
                    <span className="font-mono">
                      {formatPhoneBR(p.whatsapp_phone)}
                    </span>
                  </CardDescription>
                </div>
                {!p.active && <Badge variant="outline">Inativo</Badge>}
              </CardHeader>
              <CardContent>
                <div className="mb-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Itens</p>
                    <p className="text-lg font-semibold">
                      <Package className="mr-1 inline size-4" />
                      {p.itemsCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Valor em estoque</p>
                    <p className="text-lg font-semibold">
                      {formatBRL(p.totalValue)}
                    </p>
                  </div>
                </div>
                {p.lowStock > 0 && (
                  <Badge variant="outline" className="mb-3">
                    {p.lowStock} com estoque baixo
                  </Badge>
                )}
                <Link
                  href={`/estoque/parceiros/${p.id}`}
                  className="text-primary inline-flex items-center gap-1 text-sm hover:underline"
                >
                  Abrir janela <ArrowRight className="size-3" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
