"use client"

import { useMemo, useState } from "react"
import { ChevronDown, ChevronRight, Copy, Edit, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ProductForm } from "@/app/(app)/produtos/product-form"
import { InlineStockCell } from "@/components/estoque/inline-stock-cell"
import { DuplicateProductDialog } from "@/components/produtos/duplicate-product-dialog"
import { formatBRL } from "@/lib/format"
import { groupProducts, type ProductLot } from "@/lib/product-groups"
import type { Tables, UserRole } from "@/lib/database.types"

type Row = Pick<
  Tables<"products">,
  | "id"
  | "name"
  | "category"
  | "group_id"
  | "cost"
  | "partner_profit"
  | "my_profit"
  | "sale_price"
  | "active"
> & {
  quantity: number
}

interface Props {
  rows: Row[]
  partnerId: string
  role: UserRole
}

export function PartnerStockTable({ rows, partnerId, role }: Props) {
  const canEdit = role !== "viewer"
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<
    (Tables<"products"> & { quantity: number }) | null
  >(null)
  const [duplicating, setDuplicating] = useState<Row | null>(null)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const groups = useMemo(() => {
    const lots: ProductLot[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      group_id: r.group_id,
      cost: Number(r.cost),
      sale_price: Number(r.sale_price),
      partner_profit: Number(r.partner_profit),
      my_profit: Number(r.my_profit),
      quantity: r.quantity,
      active: r.active,
    }))
    return groupProducts(lots).sort((a, b) => a.name.localeCompare(b.name))
  }, [rows])

  function toggle(groupId: string) {
    setExpanded((curr) => {
      const next = new Set(curr)
      if (next.has(groupId)) next.delete(groupId)
      else next.add(groupId)
      return next
    })
  }

  const rowById = useMemo(() => {
    const m = new Map<string, Row>()
    for (const r of rows) m.set(r.id, r)
    return m
  }, [rows])

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Produtos consignados</h2>
        {canEdit && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" />
            Novo produto
          </Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8" />
              <TableHead>Produto</TableHead>
              <TableHead className="text-right">Custo</TableHead>
              <TableHead className="text-right">Lucro parc.</TableHead>
              <TableHead className="text-right">Meu lucro</TableHead>
              <TableHead className="text-right">Preço</TableHead>
              <TableHead className="text-right">Estoque disp.</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum produto consignado.
                </TableCell>
              </TableRow>
            )}

            {groups.map((g) => {
              const isExpanded = expanded.has(g.group_id)
              const singleLot = !g.hasMultipleLots ? g.lots[0] : null

              if (singleLot) {
                return (
                  <TableRow key={g.group_id}>
                    <TableCell />
                    <TableCell>
                      <div className="font-medium">{singleLot.name}</div>
                      {!singleLot.active && (
                        <Badge variant="outline" className="mt-1">
                          Inativo
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(singleLot.cost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(singleLot.partner_profit)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(singleLot.my_profit)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatBRL(singleLot.sale_price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <InlineStockCell
                        productId={singleLot.id}
                        quantity={singleLot.quantity}
                        disabled={!canEdit}
                      />
                    </TableCell>
                    <TableCell className="space-x-1 text-right">
                      {canEdit && (
                        <>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => setDuplicating(rowById.get(singleLot.id) ?? null)}
                            title="Duplicar (novo lote)"
                          >
                            <Copy className="size-4" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => {
                              const full = rowById.get(singleLot.id)
                              if (full) {
                                setEditing({
                                  ...(full as unknown as Tables<"products">),
                                  quantity: full.quantity,
                                })
                              }
                            }}
                            title="Editar produto"
                          >
                            <Edit className="size-4" />
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                )
              }

              return (
                <>
                  <TableRow
                    key={g.group_id}
                    className="bg-muted/30 cursor-pointer"
                    onClick={() => toggle(g.group_id)}
                  >
                    <TableCell>
                      {isExpanded ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">{g.name}</div>
                      <div className="text-muted-foreground text-xs">
                        {g.lots.length} lotes · média ponderada
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(g.avgCost)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(g.avgPartnerProfit)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(g.avgMyProfit)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatBRL(g.avgSalePrice)}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {g.totalQty}
                    </TableCell>
                    <TableCell />
                  </TableRow>

                  {isExpanded &&
                    g.lots.map((lot, idx) => (
                      <TableRow
                        key={lot.id}
                        className="bg-background border-l-4 border-l-primary/40"
                      >
                        <TableCell />
                        <TableCell className="pl-6">
                          <div className="text-muted-foreground text-sm">
                            Lote {idx + 1}
                          </div>
                          {!lot.active && (
                            <Badge variant="outline" className="mt-1">
                              Inativo
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatBRL(lot.cost)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatBRL(lot.partner_profit)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatBRL(lot.my_profit)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatBRL(lot.sale_price)}
                        </TableCell>
                        <TableCell className="text-right">
                          <InlineStockCell
                            productId={lot.id}
                            quantity={lot.quantity}
                            disabled={!canEdit}
                          />
                        </TableCell>
                        <TableCell className="space-x-1 text-right">
                          {canEdit && (
                            <>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() =>
                                  setDuplicating(rowById.get(lot.id) ?? null)
                                }
                                title="Duplicar este lote"
                              >
                                <Copy className="size-4" />
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => {
                                  const full = rowById.get(lot.id)
                                  if (full) {
                                    setEditing({
                                      ...(full as unknown as Tables<"products">),
                                      quantity: full.quantity,
                                    })
                                  }
                                }}
                                title="Editar lote"
                              >
                                <Edit className="size-4" />
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Sheet open={creating} onOpenChange={setCreating}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Novo produto consignado</SheetTitle>
            <SheetDescription>
              Informe custo, valor final e sua porcentagem do lucro.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">
            <ProductForm
              partners={[]}
              forceSource="partner"
              forcePartnerId={partnerId}
              onSuccess={() => setCreating(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      {editing && (
        <Sheet open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
          <SheetContent className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>Editar produto</SheetTitle>
            </SheetHeader>
            <div className="overflow-y-auto px-4 pb-6">
              <ProductForm
                product={editing}
                partners={[]}
                forceSource="partner"
                forcePartnerId={partnerId}
                onSuccess={() => setEditing(null)}
              />
            </div>
          </SheetContent>
        </Sheet>
      )}

      {duplicating && (
        <DuplicateProductDialog
          open={!!duplicating}
          onOpenChange={(v) => !v && setDuplicating(null)}
          product={{
            id: duplicating.id,
            name: duplicating.name,
            source: "partner",
            cost: Number(duplicating.cost),
            sale_price: Number(duplicating.sale_price),
            partner_profit: Number(duplicating.partner_profit),
            my_profit: Number(duplicating.my_profit),
          }}
        />
      )}
    </>
  )
}
