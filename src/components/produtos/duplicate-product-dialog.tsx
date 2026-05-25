"use client"

import { useMemo, useState, useTransition } from "react"
import { Copy, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { decomposePrice } from "@/lib/schemas/product"
import { duplicateProductAction } from "@/app/actions/products"
import { formatBRL } from "@/lib/format"

interface Props {
  product: {
    id: string
    name: string
    source: "own" | "partner"
    cost: number
    sale_price: number
    partner_profit: number
    my_profit: number
  }
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function DuplicateProductDialog({ product, open, onOpenChange }: Props) {
  const [cost, setCost] = useState("")
  const [salePrice, setSalePrice] = useState("")
  const [initialStock, setInitialStock] = useState("")
  const [isPending, startTransition] = useTransition()

  const currentPct = useMemo(() => {
    if (product.source !== "partner") return 100
    const totalProfit = product.sale_price - product.cost
    if (totalProfit <= 0) return 0
    return Math.round((product.my_profit / totalProfit) * 100)
  }, [product])

  const [myPercentage, setMyPercentage] = useState(String(currentPct))

  const numbers = useMemo(() => {
    const c = Number(cost || 0)
    const sp = Number(salePrice || 0)
    const pct = product.source === "partner" ? Number(myPercentage || 0) : 100
    const totalProfit = Math.max(0, sp - c)
    const result = decomposePrice({
      source: product.source,
      cost: c,
      sale_price: sp,
      my_percentage: pct,
    })
    return {
      totalProfit,
      myProfit: result.my_profit,
      partnerProfit: result.partner_profit,
      invalid: sp > 0 && sp < c,
      ready: c > 0 && sp > 0,
    }
  }, [cost, salePrice, myPercentage, product.source])

  function submit() {
    if (!numbers.ready) {
      toast.error("Preencha custo e valor final")
      return
    }
    if (numbers.invalid) {
      toast.error("Valor final precisa ser ≥ custo")
      return
    }
    const stock = parseInt(initialStock || "0", 10)
    if (Number.isNaN(stock) || stock < 0) {
      toast.error("Estoque inicial inválido")
      return
    }
    startTransition(async () => {
      const res = await duplicateProductAction({
        source_product_id: product.id,
        cost: Number(cost),
        sale_price: Number(salePrice),
        my_percentage:
          product.source === "partner" ? Number(myPercentage) : undefined,
        initial_stock: stock,
      })
      if (res.success) {
        toast.success(res.message ?? "Lote criado")
        onOpenChange(false)
        setCost("")
        setSalePrice("")
        setInitialStock("")
      } else {
        toast.error(res.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="size-4" />
            Duplicar produto
          </DialogTitle>
          <DialogDescription>
            Cria um novo lote de <strong>{product.name}</strong> vinculado ao
            mesmo grupo. Permite calcular a média ponderada entre os lotes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted/40 rounded-md border p-3 text-xs">
            <p className="text-muted-foreground mb-1">Lote atual:</p>
            <p>
              Custo {formatBRL(product.cost)} → Valor final{" "}
              {formatBRL(product.sale_price)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="dup-cost">Novo custo *</Label>
              <Input
                id="dup-cost"
                type="number"
                step="0.01"
                min={0}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dup-sale">Novo valor final *</Label>
              <Input
                id="dup-sale"
                type="number"
                step="0.01"
                min={0}
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
              />
            </div>
          </div>

          {product.source === "partner" && (
            <div className="space-y-2">
              <Label htmlFor="dup-pct">% para mim sobre o lucro</Label>
              <Input
                id="dup-pct"
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={myPercentage}
                onChange={(e) => setMyPercentage(e.target.value)}
                className="w-24"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="dup-stock">Estoque deste lote</Label>
            <Input
              id="dup-stock"
              type="number"
              min={0}
              step={1}
              value={initialStock}
              onChange={(e) => setInitialStock(e.target.value)}
              placeholder="0"
            />
          </div>

          {numbers.invalid && (
            <p className="text-destructive text-sm">
              Valor final precisa ser maior ou igual ao custo.
            </p>
          )}

          {numbers.ready && !numbers.invalid && (
            <div className="space-y-1 rounded-md border p-3 text-sm">
              <Row label="Lucro total" value={formatBRL(numbers.totalProfit)} />
              {product.source === "partner" ? (
                <>
                  <Row
                    label="Meu lucro"
                    value={formatBRL(numbers.myProfit)}
                    accent="text-emerald-600 dark:text-emerald-500"
                  />
                  <Row
                    label="Lucro do parceiro"
                    value={formatBRL(numbers.partnerProfit)}
                  />
                </>
              ) : (
                <Row
                  label="Meu lucro"
                  value={formatBRL(numbers.myProfit)}
                  accent="text-emerald-600 dark:text-emerald-500"
                />
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={submit}
            disabled={isPending || !numbers.ready || numbers.invalid}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            Criar lote
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Row({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={`font-medium ${accent ?? ""}`}>{value}</span>
    </div>
  )
}
