import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"

interface Item {
  id: string
  name: string
  qty: number
  source: "own" | "partner"
  partner_id: string | null
}

export function LowStockList({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground py-4 text-center text-sm">
        Nenhum produto com estoque baixo. 🎉
      </p>
    )
  }

  return (
    <ul className="divide-y">
      {items.slice(0, 8).map((p) => {
        const href =
          p.source === "partner" && p.partner_id
            ? `/estoque/parceiros/${p.partner_id}`
            : `/produtos`
        return (
          <li
            key={p.id}
            className="flex items-center justify-between py-2.5 text-sm"
          >
            <div className="min-w-0">
              <Link href={href} className="block truncate font-medium hover:underline">
                {p.name}
              </Link>
              <p className="text-muted-foreground text-xs">
                {p.source === "partner" ? "Parceiro" : "Próprio"}
              </p>
            </div>
            <Badge
              variant={p.qty === 0 ? "destructive" : "secondary"}
              className="ml-2 shrink-0"
              title={`Mínimo de alerta: ${LOW_STOCK_THRESHOLD}`}
            >
              {p.qty}
            </Badge>
          </li>
        )
      })}
    </ul>
  )
}
