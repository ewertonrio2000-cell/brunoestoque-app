import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, MessageCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { formatBRL, formatPhoneBR } from "@/lib/format"

import { PartnerStockTable } from "./partner-stock-table"

export default async function ParceiroEstoquePage({
  params,
}: {
  params: Promise<{ partnerId: string }>
}) {
  const { partnerId } = await params
  const user = await requireUser()
  const supabase = await createClient()

  const { data: partner } = await supabase
    .from("partners")
    .select("*")
    .eq("id", partnerId)
    .single()

  if (!partner) notFound()

  const { data: products } = await supabase
    .from("products")
    .select(
      `id, name, category, group_id, cost, partner_profit, my_profit, sale_price, active,
       inventory:inventory!inner ( quantity )`,
    )
    .eq("partner_id", partnerId)
    .eq("source", "partner")
    .order("name")

  const rows =
    products?.map((p) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory
      return { ...p, quantity: inv?.quantity ?? 0 }
    }) ?? []

  const totalValue = rows
    .filter((r) => r.active)
    .reduce((s, r) => s + Number(r.sale_price) * r.quantity, 0)
  const totalDue = rows
    .filter((r) => r.active)
    .reduce(
      (s, r) => s + (Number(r.cost) + Number(r.partner_profit)) * r.quantity,
      0,
    )

  // Repasses pendentes deste parceiro
  const { data: pendingPayouts } = await supabase
    .from("partner_payouts")
    .select("amount_due")
    .eq("partner_id", partnerId)
    .eq("status", "pendente")

  const totalPendingPayout = (pendingPayouts ?? []).reduce(
    (s, r) => s + Number(r.amount_due),
    0,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2 -ml-2">
            <Link href="/estoque/parceiros">
              <ArrowLeft className="size-4" />
              Voltar
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold">{partner.name}</h1>
          <div className="text-muted-foreground text-sm">
            {partner.contact_name && `${partner.contact_name} — `}
            <span className="font-mono">
              {formatPhoneBR(partner.whatsapp_phone)}
            </span>
            {!partner.active && (
              <Badge variant="outline" className="ml-2">
                Inativo
              </Badge>
            )}
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/vendas/nova?partner=${partner.id}`}>
            <MessageCircle className="size-4" />
            Vender deste parceiro
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Valor em estoque (preço final)</CardDescription>
            <CardTitle className="text-2xl">{formatBRL(totalValue)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Devido se vender tudo</CardDescription>
            <CardTitle className="text-2xl">{formatBRL(totalDue)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Repasses pendentes</CardDescription>
            <CardTitle className="text-2xl">
              {formatBRL(totalPendingPayout)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <PartnerStockTable
        rows={rows}
        partnerId={partnerId}
        role={user.profile.role}
      />
    </div>
  )
}
