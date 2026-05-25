"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2, Minus, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createSaleAction } from "@/app/actions/sales"
import { formatBRL, PAYMENT_METHOD_LABELS } from "@/lib/format"
import type { PaymentMethod } from "@/lib/database.types"

interface Product {
  id: string
  name: string
  source: "own" | "partner"
  partner_id: string | null
  cost: number
  partner_profit: number
  my_profit: number
  sale_price: number
  quantity: number
}

interface Partner {
  id: string
  name: string
}

interface CartItem {
  product: Product
  quantity: number
}

interface Props {
  products: Product[]
  partners: Partner[]
  initialPartnerId: string | null
}

export function Pdv({ products, partners, initialPartnerId }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [channel, setChannel] = useState<"proprio" | "parceiro">(
    initialPartnerId ? "parceiro" : "proprio",
  )
  const [partnerId, setPartnerId] = useState<string | null>(initialPartnerId)
  const [search, setSearch] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [discount, setDiscount] = useState<string>("0")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("dinheiro")
  const [customerName, setCustomerName] = useState("")
  const [notes, setNotes] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  // Filtragem de produtos por canal
  const filteredProducts = useMemo(() => {
    let list = products
    if (channel === "proprio") {
      list = list.filter((p) => p.source === "own")
    } else if (partnerId) {
      list = list.filter(
        (p) => p.source === "partner" && p.partner_id === partnerId,
      )
    } else {
      list = []
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim()
      list = list.filter((p) => p.name.toLowerCase().includes(q))
    }
    return list.slice(0, 30)
  }, [products, channel, partnerId, search])

  // Reset cart quando trocar canal/parceiro
  function handleChannelChange(next: "proprio" | "parceiro") {
    if (cart.length > 0 && !confirm("Trocar canal vai limpar o carrinho. Continuar?"))
      return
    setChannel(next)
    setCart([])
    if (next === "proprio") setPartnerId(null)
    setSearch("")
  }

  function handlePartnerChange(next: string) {
    if (cart.length > 0 && !confirm("Trocar parceiro vai limpar o carrinho. Continuar?"))
      return
    setPartnerId(next)
    setCart([])
    // atualiza URL pra refletir parceiro
    const sp = new URLSearchParams(searchParams)
    sp.set("partner", next)
    router.replace(`/vendas/nova?${sp.toString()}`)
  }

  const addToCart = useCallback((product: Product) => {
    setCart((curr) => {
      const existing = curr.find((c) => c.product.id === product.id)
      if (existing) {
        if (existing.quantity + 1 > product.quantity) {
          toast.error(
            `Estoque insuficiente. Disponível: ${product.quantity}`,
          )
          return curr
        }
        return curr.map((c) =>
          c.product.id === product.id
            ? { ...c, quantity: c.quantity + 1 }
            : c,
        )
      }
      if (product.quantity < 1) {
        toast.error("Produto sem estoque")
        return curr
      }
      return [...curr, { product, quantity: 1 }]
    })
    setSearch("")
    searchRef.current?.focus()
  }, [])

  function updateQty(productId: string, delta: number) {
    setCart((curr) =>
      curr
        .map((c) => {
          if (c.product.id !== productId) return c
          const next = c.quantity + delta
          if (next <= 0) return null
          if (next > c.product.quantity) {
            toast.error(`Máx. disponível: ${c.product.quantity}`)
            return c
          }
          return { ...c, quantity: next }
        })
        .filter(Boolean) as CartItem[],
    )
  }

  function removeFromCart(productId: string) {
    setCart((curr) => curr.filter((c) => c.product.id !== productId))
  }

  function clearCart() {
    if (cart.length === 0) return
    if (!confirm("Limpar carrinho?")) return
    setCart([])
  }

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (s, c) => s + Number(c.product.sale_price) * c.quantity,
        0,
      ),
    [cart],
  )
  const discountNum = Math.max(0, Math.min(subtotal, Number(discount) || 0))
  const total = subtotal - discountNum

  // Detalhamento para canal de parceiro
  const partnerSplit = useMemo(() => {
    if (channel !== "parceiro")
      return { costSum: 0, partnerProfitSum: 0, mySumNet: 0, amountDue: 0 }
    let costSum = 0
    let partnerProfitSum = 0
    let mySumNet = 0
    for (const c of cart) {
      costSum += Number(c.product.cost) * c.quantity
      partnerProfitSum += Number(c.product.partner_profit) * c.quantity
      mySumNet += Number(c.product.my_profit) * c.quantity
    }
    const amountDue = costSum + partnerProfitSum
    return { costSum, partnerProfitSum, mySumNet, amountDue }
  }, [cart, channel])

  async function finalize() {
    if (cart.length === 0) {
      toast.error("Carrinho vazio")
      return
    }
    if (channel === "parceiro" && !partnerId) {
      toast.error("Selecione um parceiro")
      return
    }

    const confirmMessage = `Finalizar venda de ${formatBRL(total)}?`
    if (!confirm(confirmMessage)) return

    setSubmitting(true)
    try {
      const res = await createSaleAction({
        channel,
        partner_id: channel === "parceiro" ? partnerId : null,
        customer_name: customerName || null,
        payment_method: paymentMethod,
        discount: discountNum,
        notes: notes || null,
        items: cart.map((c) => ({
          product_id: c.product.id,
          quantity: c.quantity,
        })),
      })
      if (!res.success) {
        toast.error(res.error)
        return
      }
      toast.success(res.message ?? "Venda registrada")
      router.push(`/vendas/${res.data.sale_id}?nova=1`)
    } finally {
      setSubmitting(false)
    }
  }

  // Atalhos de teclado: F2 busca, F8 finaliza, Esc limpa
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "F2") {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === "F8") {
        e.preventDefault()
        finalize()
      } else if (e.key === "Escape") {
        if (cart.length > 0 && document.activeElement === document.body) {
          clearCart()
        }
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, total, channel, partnerId])

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">Nova venda</h1>
          <p className="text-muted-foreground text-sm">
            Atalhos: <kbd className="bg-muted rounded px-1.5 text-xs">F2</kbd>{" "}
            buscar ·{" "}
            <kbd className="bg-muted rounded px-1.5 text-xs">F8</kbd> finalizar
            · <kbd className="bg-muted rounded px-1.5 text-xs">Esc</kbd> limpar
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Canal de venda</CardTitle>
            <CardDescription>
              Determina quais produtos podem ser vendidos.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Tabs
              value={channel}
              onValueChange={(v) =>
                handleChannelChange(v as "proprio" | "parceiro")
              }
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="proprio">Estoque próprio</TabsTrigger>
                <TabsTrigger value="parceiro">Parceiro</TabsTrigger>
              </TabsList>
            </Tabs>

            {channel === "parceiro" && (
              <div className="space-y-2">
                <Label>Parceiro</Label>
                <Select
                  value={partnerId ?? undefined}
                  onValueChange={(v) => v && handlePartnerChange(v)}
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Buscar produto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-2 left-2 size-4" />
              <Input
                ref={searchRef}
                autoFocus
                className="pl-8"
                placeholder="Digite o nome do produto…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                disabled={channel === "parceiro" && !partnerId}
              />
            </div>
            {search && filteredProducts.length === 0 && (
              <p className="text-muted-foreground py-4 text-center text-sm">
                Nenhum produto encontrado.
              </p>
            )}
            {search && filteredProducts.length > 0 && (
              <ul className="max-h-96 divide-y overflow-y-auto rounded-md border">
                {filteredProducts.map((p) => (
                  <li
                    key={p.id}
                    className="hover:bg-muted/50 flex cursor-pointer items-center justify-between gap-3 p-3 text-sm"
                    onClick={() => addToCart(p)}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      {channel === "parceiro" && (
                        <p className="text-muted-foreground mt-1 text-xs">
                          {formatBRL(p.cost)} +{" "}
                          {formatBRL(p.partner_profit)} +{" "}
                          {formatBRL(p.my_profit)}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {formatBRL(p.sale_price)}
                      </p>
                      <Badge
                        variant={
                          p.quantity === 0
                            ? "destructive"
                            : p.quantity < 5
                              ? "outline"
                              : "secondary"
                        }
                        className="mt-1"
                      >
                        {p.quantity} disp.
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="lg:sticky lg:top-20 lg:self-start">
        <CardHeader>
          <CardTitle>Carrinho</CardTitle>
          <CardDescription>
            {cart.length === 0
              ? "Adicione produtos para iniciar"
              : `${cart.length} ${cart.length === 1 ? "item" : "itens"}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {cart.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Vazio
            </p>
          ) : (
            <ul className="max-h-96 space-y-2 overflow-y-auto">
              {cart.map((c) => (
                <li key={c.product.id} className="rounded-md border p-2 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{c.product.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {formatBRL(c.product.sale_price)} cada
                      </p>
                    </div>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      onClick={() => removeFromCart(c.product.id)}
                      aria-label="Remover"
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon-xs"
                        variant="outline"
                        onClick={() => updateQty(c.product.id, -1)}
                      >
                        <Minus className="size-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {c.quantity}
                      </span>
                      <Button
                        size="icon-xs"
                        variant="outline"
                        onClick={() => updateQty(c.product.id, +1)}
                      >
                        <Plus className="size-3" />
                      </Button>
                    </div>
                    <p className="font-semibold">
                      {formatBRL(
                        Number(c.product.sale_price) * c.quantity,
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {cart.length > 0 && (
            <>
              <Separator />

              <div className="space-y-1 text-sm">
                <Row label="Subtotal" value={formatBRL(subtotal)} />
                <div className="flex items-center justify-between">
                  <Label htmlFor="discount" className="text-sm">
                    Desconto
                  </Label>
                  <Input
                    id="discount"
                    type="number"
                    min={0}
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-24 text-right"
                  />
                </div>
                <Row
                  label="Total"
                  value={formatBRL(total)}
                  bold
                  className="pt-1 text-base"
                />
              </div>

              {channel === "parceiro" && (
                <div className="bg-muted/40 space-y-1 rounded-md border p-2 text-xs">
                  <p className="font-medium">Detalhamento parceiro</p>
                  <Row
                    label="Custo (devido)"
                    value={formatBRL(partnerSplit.costSum)}
                  />
                  <Row
                    label="Lucro parceiro"
                    value={formatBRL(partnerSplit.partnerProfitSum)}
                  />
                  <Row
                    label="Meu lucro (bruto)"
                    value={formatBRL(partnerSplit.mySumNet)}
                  />
                  <Separator className="my-1" />
                  <Row
                    label="Cabe ao parceiro"
                    value={formatBRL(partnerSplit.amountDue)}
                    bold
                  />
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="payment">Forma de pagamento</Label>
                <Select
                  value={paymentMethod}
                  onValueChange={(v) =>
                    setPaymentMethod(v as PaymentMethod)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer">Cliente (opcional)</Label>
                <Input
                  id="customer"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nome do cliente"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Observações (opcional)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </>
          )}
        </CardContent>
        {cart.length > 0 && (
          <CardFooter className="flex-col gap-2">
            <Button
              className="w-full"
              size="lg"
              onClick={finalize}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              Finalizar venda — {formatBRL(total)}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearCart}
              disabled={submitting}
              className="w-full"
            >
              Limpar carrinho
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}

function Row({
  label,
  value,
  bold,
  className,
}: {
  label: string
  value: string
  bold?: boolean
  className?: string
}) {
  return (
    <div
      className={`flex items-center justify-between ${
        bold ? "font-semibold" : ""
      } ${className ?? ""}`}
    >
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  )
}
