"use client"

import { useMemo, useState, useTransition } from "react"
import { Edit, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { deleteProductAction } from "@/app/actions/products"
import { formatBRL, PRODUCT_SOURCE_LABELS } from "@/lib/format"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"
import type { Tables, UserRole } from "@/lib/database.types"

import { ProductForm } from "./product-form"

type ProductRow = Tables<"products"> & {
  quantity: number
  partner_name: string | null
}

interface Props {
  products: ProductRow[]
  partners: Array<{ id: string; name: string }>
  role: UserRole
}

export function ProductsList({ products, partners, role }: Props) {
  const [search, setSearch] = useState("")
  const [sourceFilter, setSourceFilter] = useState<"all" | "own" | "partner">(
    "all",
  )
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "zero">("all")
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<ProductRow | null>(null)
  const [isPending, startTransition] = useTransition()

  const canEdit = role !== "viewer"
  const canDelete = role === "owner"

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return products.filter((p) => {
      if (sourceFilter !== "all" && p.source !== sourceFilter) return false
      if (stockFilter === "low" && p.quantity > LOW_STOCK_THRESHOLD) return false
      if (stockFilter === "zero" && p.quantity > 0) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q) ||
        (p.partner_name ?? "").toLowerCase().includes(q)
      )
    })
  }, [products, search, sourceFilter, stockFilter])

  function handleDelete(id: string) {
    if (!confirm("Excluir este produto? Esta ação não pode ser desfeita.")) return
    startTransition(async () => {
      const res = await deleteProductAction(id)
      if (res.success) toast.success(res.message ?? "Produto excluído")
      else toast.error(res.error)
    })
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="text-muted-foreground absolute top-2 left-2 size-4" />
            <Input
              className="pl-8"
              placeholder="Buscar por nome, categoria, parceiro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            value={sourceFilter}
            onValueChange={(v) =>
              setSourceFilter(v as "all" | "own" | "partner")
            }
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as origens</SelectItem>
              <SelectItem value="own">Próprio</SelectItem>
              <SelectItem value="partner">Parceiro</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={stockFilter}
            onValueChange={(v) =>
              setStockFilter(v as "all" | "low" | "zero")
            }
          >
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os estoques</SelectItem>
              <SelectItem value="low">Estoque baixo</SelectItem>
              <SelectItem value="zero">Sem estoque</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
              <TableHead>Nome</TableHead>
              <TableHead>Origem</TableHead>
              <TableHead className="text-right">Preço</TableHead>
              <TableHead className="text-right">Estoque</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum produto encontrado.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <div className="font-medium">{p.name}</div>
                  {p.partner_name && (
                    <div className="text-muted-foreground text-xs">
                      {p.partner_name}
                    </div>
                  )}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={p.source === "own" ? "secondary" : "outline"}
                  >
                    {PRODUCT_SOURCE_LABELS[p.source]}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatBRL(p.sale_price)}
                </TableCell>
                <TableCell className="text-right">
                  {p.quantity <= LOW_STOCK_THRESHOLD ? (
                    <Badge
                      variant={p.quantity === 0 ? "destructive" : "outline"}
                    >
                      {p.quantity}
                    </Badge>
                  ) : (
                    p.quantity
                  )}
                </TableCell>
                <TableCell>
                  {p.active ? (
                    <Badge variant="secondary">Ativo</Badge>
                  ) : (
                    <Badge variant="outline">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell className="space-x-1 text-right">
                  {canEdit && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => setEditing(p)}
                      aria-label="Editar"
                    >
                      <Edit className="size-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => handleDelete(p.id)}
                      disabled={isPending}
                      aria-label="Excluir"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Sheet open={creating} onOpenChange={setCreating}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Novo produto</SheetTitle>
            <SheetDescription>
              Defina origem, custo e margens. O preço de venda é calculado
              automaticamente.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">
            <ProductForm
              partners={partners}
              onSuccess={() => setCreating(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Editar produto</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">
            <ProductForm
              product={editing}
              partners={partners}
              onSuccess={() => setEditing(null)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
