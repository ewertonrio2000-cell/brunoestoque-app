import Link from "next/link"
import { Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import {
  formatBRL,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
  SALE_STATUS_LABELS,
} from "@/lib/format"

export const dynamic = "force-dynamic"

export default async function VendasPage() {
  await requireUser()
  const supabase = await createClient()

  const { data: sales } = await supabase
    .from("sales")
    .select(
      `id, sale_number, channel, status, total, payment_method, customer_name, created_at,
       partner:partners ( name )`,
    )
    .order("created_at", { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Vendas</h1>
          <p className="text-muted-foreground text-sm">
            Últimas 100 vendas registradas.
          </p>
        </div>
        <Button asChild>
          <Link href="/vendas/nova">
            <Plus className="size-4" />
            Nova venda
          </Link>
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead>Cliente / Parceiro</TableHead>
              <TableHead>Pagamento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(sales ?? []).length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhuma venda registrada.
                </TableCell>
              </TableRow>
            )}
            {(sales ?? []).map((s) => {
              const partner = Array.isArray(s.partner) ? s.partner[0] : s.partner
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs">
                    <Link
                      href={`/vendas/${s.id}`}
                      className="hover:underline"
                    >
                      #{s.sale_number}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDateTime(s.created_at)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={s.channel === "proprio" ? "secondary" : "outline"}
                    >
                      {s.channel === "proprio" ? "Próprio" : "Parceiro"}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-48 truncate">
                    {s.channel === "parceiro"
                      ? partner?.name ?? "—"
                      : s.customer_name ?? "—"}
                  </TableCell>
                  <TableCell>{PAYMENT_METHOD_LABELS[s.payment_method]}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        s.status === "concluida"
                          ? "secondary"
                          : s.status === "devolvida"
                            ? "outline"
                            : "destructive"
                      }
                    >
                      {SALE_STATUS_LABELS[s.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatBRL(s.total)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
