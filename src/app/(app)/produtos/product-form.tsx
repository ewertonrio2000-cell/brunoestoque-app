"use client"

import { useActionState, useEffect, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  createProductAction,
  updateProductAction,
} from "@/app/actions/products"
import { decomposePrice } from "@/lib/schemas/product"
import { formatBRL } from "@/lib/format"
import type { Tables } from "@/lib/database.types"

interface PartnerOption {
  id: string
  name: string
}

interface Props {
  product?: (Tables<"products"> & { quantity?: number }) | null
  partners: PartnerOption[]
  onSuccess?: () => void
  forcePartnerId?: string | null
  forceSource?: "own" | "partner"
}

export function ProductForm({
  product,
  partners,
  onSuccess,
  forcePartnerId,
  forceSource,
}: Props) {
  const action = product ? updateProductAction : createProductAction
  const [state, formAction, isPending] = useActionState(action, null)

  const initialSource: "own" | "partner" =
    forceSource ?? product?.source ?? "own"

  // Recompõe my_percentage a partir dos valores existentes (para edição)
  const initialPct =
    product && product.source === "partner"
      ? (() => {
          const totalProfit =
            Number(product.sale_price) - Number(product.cost)
          if (totalProfit <= 0) return 0
          return Math.round(
            (Number(product.my_profit) / totalProfit) * 100,
          )
        })()
      : 50

  const [source, setSource] = useState<"own" | "partner">(initialSource)
  const [cost, setCost] = useState<string>(String(product?.cost ?? "0"))
  const [salePrice, setSalePrice] = useState<string>(
    String(product?.sale_price ?? "0"),
  )
  const [myPercentage, setMyPercentage] = useState<string>(String(initialPct))
  const [initialStock, setInitialStock] = useState<string>(
    String(product?.quantity ?? 0),
  )

  const numbers = useMemo(() => {
    const c = Number(cost || 0)
    const sp = Number(salePrice || 0)
    const pct = source === "partner" ? Number(myPercentage || 0) : 100
    const totalProfit = Math.max(0, sp - c)
    const result = decomposePrice({
      source,
      cost: c,
      sale_price: sp,
      my_percentage: pct,
    })
    return {
      totalProfit,
      myProfit: result.my_profit,
      partnerProfit: result.partner_profit,
      invalid: sp > 0 && sp < c,
    }
  }, [cost, salePrice, myPercentage, source])

  useEffect(() => {
    if (!state) return
    if (state.success) {
      toast.success(state.message ?? "Salvo")
      onSuccess?.()
    } else {
      toast.error(state.error)
    }
  }, [state, onSuccess])

  return (
    <form action={formAction} className="space-y-4">
      {product && <input type="hidden" name="id" value={product.id} />}

      {/* Origem */}
      <div className="space-y-2">
        <Label>Origem</Label>
        <Tabs
          value={source}
          onValueChange={(v) => setSource(v as "own" | "partner")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="own"
              disabled={!!forceSource && forceSource !== "own"}
            >
              Próprio
            </TabsTrigger>
            <TabsTrigger
              value="partner"
              disabled={!!forceSource && forceSource !== "partner"}
            >
              Parceiro
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <input type="hidden" name="source" value={source} />
      </div>

      {source === "partner" && (
        <div className="space-y-2">
          <Label htmlFor="partner_id">Parceiro *</Label>
          <Select
            name="partner_id"
            defaultValue={forcePartnerId ?? product?.partner_id ?? undefined}
            disabled={!!forcePartnerId}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Selecione um parceiro" />
            </SelectTrigger>
            <SelectContent>
              {partners.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Field
        label="Nome *"
        name="name"
        defaultValue={product?.name}
        required
      />

      <div className="space-y-2">
        <Label htmlFor="category">Categoria</Label>
        <Input
          id="category"
          name="category"
          defaultValue={product?.category ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={product?.description ?? ""}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="initial_stock">
            {product ? "Estoque disponível" : "Estoque inicial"}
          </Label>
          <Input
            id="initial_stock"
            name="initial_stock"
            type="number"
            min={0}
            step={1}
            value={initialStock}
            onChange={(e) => setInitialStock(e.target.value)}
          />
          {product && (
            <p className="text-muted-foreground text-xs">
              Atual: {product.quantity ?? 0}. Alterar registra um ajuste no
              histórico.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="active">Status</Label>
          <div className="flex h-8 items-center gap-2">
            <Switch
              id="active"
              name="active"
              defaultChecked={product?.active ?? true}
            />
            <span className="text-sm">Ativo</span>
          </div>
        </div>
      </div>

      {/* Bloco financeiro */}
      <div className="bg-muted/40 space-y-3 rounded-md border p-3">
        <p className="text-sm font-medium">Preço</p>

        <div className="grid grid-cols-2 gap-3">
          <MoneyField
            label="Custo"
            name="cost"
            value={cost}
            onChange={setCost}
          />
          <MoneyField
            label="Valor final"
            name="sale_price"
            value={salePrice}
            onChange={setSalePrice}
          />
        </div>

        {source === "partner" && (
          <div className="space-y-2">
            <Label htmlFor="my_percentage">% para mim sobre o lucro</Label>
            <div className="flex items-center gap-2">
              <Input
                id="my_percentage"
                name="my_percentage"
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={myPercentage}
                onChange={(e) => setMyPercentage(e.target.value)}
                className="w-24"
              />
              <span className="text-muted-foreground text-sm">
                % (parceiro fica com{" "}
                {Math.max(0, 100 - Number(myPercentage || 0)).toFixed(1)}%)
              </span>
            </div>
          </div>
        )}

        {numbers.invalid && (
          <p className="text-destructive text-sm">
            Valor final precisa ser maior ou igual ao custo.
          </p>
        )}

        <div className="space-y-1 border-t pt-2 text-sm">
          <Row label="Lucro total" value={formatBRL(numbers.totalProfit)} />
          {source === "partner" ? (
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
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isPending || numbers.invalid}
      >
        {isPending && <Loader2 className="size-4 animate-spin" />}
        {product ? "Salvar" : "Criar produto"}
      </Button>
    </form>
  )
}

function Field({
  label,
  name,
  defaultValue,
  required,
}: {
  label: string
  name: string
  defaultValue?: string
  required?: boolean
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
      />
    </div>
  )
}

function MoneyField({
  label,
  name,
  value,
  onChange,
}: {
  label: string
  name: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type="number"
        step="0.01"
        min={0}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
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
