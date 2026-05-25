"use client"

import { useMemo, useState } from "react"
import { Copy, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { InlineStockCell } from "@/components/estoque/inline-stock-cell"
import { DuplicateProductDialog } from "@/components/produtos/duplicate-product-dialog"
import { formatBRL } from "@/lib/format"
import type { UserRole } from "@/lib/database.types"

interface Row {
  id: string
  name: string
  category: string | null
  cost: number
  sale_price: number
  partner_profit: number
  my_profit: number
  active: boolean
  quantity: number
}

export function OwnStockTable({ rows, role }: { rows: Row[]; role: UserRole }) {
  const [search, setSearch] = useState("")
  const [duplicating, setDuplicating] = useState<Row | null>(null)
  const canEdit = role !== "viewer"

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.category ?? "").toLowerCase().includes(q),
    )
  }, [rows, search])

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="text-muted-foreground absolute top-2 left-2 size-4" />
          <Input
            className="pl-8"
            placeholder="Buscar produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="text-muted-foreground text-sm">
          {filtered.length} produtos
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead className="text-right">Custo</TableHead>
              <TableHead className="text-right">Preço</TableHead>
              <TableHead className="text-right">Estoque disponível</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum produto cadastrado.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <div className="font-medium">{r.name}</div>
                  {r.category && (
                    <div className="text-muted-foreground text-xs">
                      {r.category}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right">{formatBRL(r.cost)}</TableCell>
                <TableCell className="text-right font-medium">
                  {formatBRL(r.sale_price)}
                </TableCell>
                <TableCell className="text-right">
                  <InlineStockCell
                    productId={r.id}
                    quantity={r.quantity}
                    disabled={!canEdit}
                  />
                </TableCell>
                <TableCell className="text-right">
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDuplicating(r)}
                      title="Duplicar como novo lote"
                    >
                      <Copy className="size-3" />
                      Duplicar
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {duplicating && (
        <DuplicateProductDialog
          open={!!duplicating}
          onOpenChange={(v) => !v && setDuplicating(null)}
          product={{
            id: duplicating.id,
            name: duplicating.name,
            source: "own",
            cost: duplicating.cost,
            sale_price: duplicating.sale_price,
            partner_profit: duplicating.partner_profit,
            my_profit: duplicating.my_profit,
          }}
        />
      )}
    </>
  )
}
