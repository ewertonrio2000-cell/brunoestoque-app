import Link from "next/link"
import {
  AlertTriangle,
  ArrowRight,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { formatBRL, formatNumber } from "@/lib/format"
import { LOW_STOCK_THRESHOLD } from "@/lib/constants"

import { SalesChart } from "./sales-chart"
import { LowStockList } from "./low-stock-list"

export default async function DashboardPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  const [
    { data: todaySales },
    { data: monthSales },
    { data: pendingPayouts },
    { data: lowStockItems },
    { data: recentSales },
  ] = await Promise.all([
    supabase
      .from("sales")
      .select("total, channel")
      .eq("status", "concluida")
      .gte("created_at", startOfToday.toISOString()),
    supabase
      .from("sales")
      .select(
        `total, channel, sale_items ( unit_my_profit, quantity )`,
      )
      .eq("status", "concluida")
      .gte("created_at", startOfMonth.toISOString()),
    supabase
      .from("partner_payouts")
      .select("amount_due")
      .eq("status", "pendente"),
    supabase
      .from("products")
      .select(
        `id, name, source, partner_id, inventory:inventory!inner ( quantity )`,
      )
      .eq("active", true)
      .order("name"),
    supabase
      .from("sales")
      .select("id, sale_number, channel, total, status, created_at, customer_name")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const todayTotal = (todaySales ?? []).reduce((s, r) => s + Number(r.total), 0)
  const monthTotal = (monthSales ?? []).reduce((s, r) => s + Number(r.total), 0)
  const monthProfit = (monthSales ?? []).reduce((sum, sale) => {
    const items = sale.sale_items as Array<{
      unit_my_profit: number
      quantity: number
    }>
    return (
      sum +
      items.reduce(
        (s, it) => s + Number(it.unit_my_profit) * it.quantity,
        0,
      )
    )
  }, 0)

  const payoutsTotal = (pendingPayouts ?? []).reduce(
    (s, r) => s + Number(r.amount_due),
    0,
  )

  const lowStock = (lowStockItems ?? [])
    .map((p) => {
      const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory
      return { ...p, qty: inv?.quantity ?? 0 }
    })
    .filter((p) => p.qty <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.qty - b.qty)

  // Buscar série dos últimos 30 dias para o gráfico
  const { data: salesHistory } = await supabase
    .from("sales")
    .select("total, channel, created_at")
    .eq("status", "concluida")
    .gte("created_at", thirtyDaysAgo.toISOString())
    .order("created_at")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">
          Olá, {user.profile.full_name?.split(" ")[0] ?? "bem-vindo"} 👋
        </h1>
        <p className="text-muted-foreground text-sm">
          Visão geral do seu negócio.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Faturamento hoje"
          value={formatBRL(todayTotal)}
          icon={ShoppingCart}
          hint={`${todaySales?.length ?? 0} vendas`}
        />
        <KpiCard
          title="Faturamento do mês"
          value={formatBRL(monthTotal)}
          icon={Receipt}
          hint={`${monthSales?.length ?? 0} vendas`}
        />
        <KpiCard
          title="Meu lucro no mês"
          value={formatBRL(monthProfit)}
          icon={TrendingUp}
          accent="text-emerald-600 dark:text-emerald-500"
        />
        <KpiCard
          title="Repasses pendentes"
          value={formatBRL(payoutsTotal)}
          icon={Wallet}
          hint={`${pendingPayouts?.length ?? 0} repasses`}
          accent={payoutsTotal > 0 ? "text-amber-600 dark:text-amber-500" : ""}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Vendas dos últimos 30 dias</CardTitle>
            <CardDescription>
              Faturamento diário, separado por canal.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <SalesChart data={salesHistory ?? []} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-500" />
                Estoque baixo
              </CardTitle>
              <CardDescription>
                {lowStock.length} produtos abaixo do mínimo
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <LowStockList items={lowStock} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Vendas recentes</CardTitle>
            <CardDescription>Últimas 5 vendas</CardDescription>
          </div>
          <Link
            href="/vendas"
            className="text-primary inline-flex items-center gap-1 text-sm hover:underline"
          >
            Ver todas <ArrowRight className="size-3" />
          </Link>
        </CardHeader>
        <CardContent>
          {(recentSales ?? []).length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              Nenhuma venda ainda.{" "}
              <Link
                href="/vendas/nova"
                className="text-primary underline-offset-4 hover:underline"
              >
                Registrar primeira venda
              </Link>
            </p>
          ) : (
            <ul className="divide-y">
              {(recentSales ?? []).map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <Link
                    href={`/vendas/${s.id}`}
                    className="hover:underline"
                  >
                    #{formatNumber(Number(s.sale_number))} —{" "}
                    {s.channel === "proprio" ? "Próprio" : "Parceiro"}
                    {s.customer_name ? ` — ${s.customer_name}` : ""}
                  </Link>
                  <span className="font-medium">{formatBRL(s.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function KpiCard({
  title,
  value,
  icon: Icon,
  hint,
  accent,
}: {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  hint?: string
  accent?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">
          {title}
        </CardTitle>
        <Icon className="text-muted-foreground size-4" />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-semibold ${accent ?? ""}`}>{value}</div>
        {hint && (
          <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
        )}
      </CardContent>
    </Card>
  )
}
