"use client"

import { useActionState, useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { adjustStockAction } from "@/app/actions/products"

interface Props {
  productId: string
  productName: string
  currentQuantity: number
  open: boolean
  onOpenChange: (v: boolean) => void
}

export function StockAdjustDialog({
  productId,
  productName,
  currentQuantity,
  open,
  onOpenChange,
}: Props) {
  const [type, setType] = useState<"entrada" | "ajuste" | "perda">("entrada")
  const [state, formAction, isPending] = useActionState(adjustStockAction, null)

  useEffect(() => {
    if (!state) return
    if (state.success) {
      toast.success(state.message ?? "Estoque atualizado")
      onOpenChange(false)
    } else {
      toast.error(state.error)
    }
  }, [state, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ajustar estoque</DialogTitle>
          <DialogDescription>
            {productName} — estoque atual:{" "}
            <strong>{currentQuantity}</strong>
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="product_id" value={productId} />

          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select
              value={type}
              onValueChange={(v) =>
                setType(v as "entrada" | "ajuste" | "perda")
              }
              name="type"
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">Entrada (positivo)</SelectItem>
                <SelectItem value="ajuste">Ajuste (manual)</SelectItem>
                <SelectItem value="perda">Perda (negativo)</SelectItem>
              </SelectContent>
            </Select>
            <input type="hidden" name="type" value={type} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="delta">
              Quantidade{" "}
              {type === "perda" ? "(use negativo, ex.: -3)" : ""}
              {type === "ajuste" ? "(positivo ou negativo)" : ""}
              {type === "entrada" ? "(positivo)" : ""}
            </Label>
            <Input
              id="delta"
              name="delta"
              type="number"
              step={1}
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo *</Label>
            <Textarea
              id="reason"
              name="reason"
              required
              minLength={2}
              rows={2}
              placeholder="Ex.: compra do fornecedor X / contagem física / produto danificado"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Aplicar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
