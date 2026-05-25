"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { Check, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { setStockAction } from "@/app/actions/products"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"

/**
 * Célula de tabela com inline editing do estoque.
 * - Mostra a quantidade atual; se for baixa, com badge colorido.
 * - Click foca o input. Enter salva, Esc cancela.
 * - Após salvar, mostra ✓ por 1.2s.
 */
export function InlineStockCell({
  productId,
  quantity,
  disabled = false,
}: {
  productId: string
  quantity: number
  disabled?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(String(quantity))
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(String(quantity))
    }
  }, [quantity, editing])

  useEffect(() => {
    if (!savedAt) return
    const t = setTimeout(() => setSavedAt(null), 1200)
    return () => clearTimeout(t)
  }, [savedAt])

  function startEdit() {
    if (disabled) return
    setEditing(true)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    })
  }

  function commit() {
    const target = parseInt(value, 10)
    if (Number.isNaN(target) || target < 0) {
      setValue(String(quantity))
      setEditing(false)
      return
    }
    if (target === quantity) {
      setEditing(false)
      return
    }
    startTransition(async () => {
      const res = await setStockAction(productId, target)
      setEditing(false)
      if (res.success) {
        setSavedAt(Date.now())
      } else {
        toast.error(res.error)
        setValue(String(quantity))
      }
    })
  }

  function cancel() {
    setValue(String(quantity))
    setEditing(false)
  }

  const low = quantity <= LOW_STOCK_THRESHOLD
  const zero = quantity === 0

  if (editing) {
    return (
      <div className="flex items-center justify-end gap-1">
        <Input
          ref={inputRef}
          type="number"
          min={0}
          step={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              commit()
            } else if (e.key === "Escape") {
              e.preventDefault()
              cancel()
            }
          }}
          onBlur={commit}
          className="h-7 w-20 text-right"
          disabled={isPending}
        />
        {isPending && <Loader2 className="size-3 animate-spin" />}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={startEdit}
      disabled={disabled}
      className="hover:bg-muted/60 inline-flex min-w-16 items-center justify-end gap-1 rounded px-2 py-1 text-right transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      title={disabled ? "" : "Clique para editar"}
    >
      {savedAt && <Check className="size-3 text-emerald-500" />}
      {low ? (
        <Badge
          variant={zero ? "destructive" : "outline"}
          className="font-mono"
        >
          {quantity}
        </Badge>
      ) : (
        <span className="font-medium">{quantity}</span>
      )}
    </button>
  )
}
