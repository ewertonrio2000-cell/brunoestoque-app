import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { formatBRL } from "@/lib/format"

export const dynamic = "force-dynamic"

export default async function RelatoriosPage() {
  await requireUser()
  const supabase = await createClient()

  const startOfMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  ).toISOString()

  const [{ data: sales }, { data: payouts }] = await Promise.all([
    supabase
      .from("sales")
      .select(
        `id, channel, total, subtotal, discount, status, created_at, partner_id,
         partner:partners ( name ),
         sale_items ( quantity, unit_cost, unit_partner_profit, unit_my_profit )`,
      )
      .eq("status", "concluida")
      .gte("created_at", startOfMonth),
    supabase
      .from("partner_payouts")
      .select(
        `amount_due, status, partner_id,
         partner:partners ( name )`,
      )
      .gte("created_at", startOfMonth),
  ])

  let receita = 0
  let descontos = 0
  let custoTotal = 0
  let lucroParceirosPagar = 0
  let meuLucro = 0
  let receitaProprio = 0
  let receitaParceiro = 0

  for (const sale of sales ?? []) {
    const total = Number(sale.total)
    receita += total
    descontos += Number(sale.discount)
    if (sale.channel === "proprio") receitaProprio += total
    else receitaParceiro += total

    const items = sale.sale_items as Array<{
      quantity: number
      unit_cost: number
      unit_partner_profit: number
      unit_my_profit: number
    }>
    for (const it of items) {
      custoTotal += Number(it.unit_cost) * it.quantity
      lucroParceirosPagar += Number(it.unit_partner_profit) * it.quantity
      meuLucro += Number(it.unit_my_profit) * it.quantity
    }
  }

  // Lucro líquido = receita - custo - lucro parceiros (do que vendi). Equivale a meuLucro - descontos.
  const lucroLiquido = meuLucro - descontos

  // Por parceiro
  const byPartner = new Map<
    string,
    { name: string; vendido: number; devido: number; pago: number }
  >()
  for (const sale of sales ?? []) {
    if (sale.channel !== "parceiro") continue
    const partner = Array.isArray(sale.partner) ? sale.partner[0] : sale.partner
    const key = sale.partner_id ?? "—"
    if (!byPartner.has(key))
      byPartner.set(key, {
        name: partner?.name ?? "—",
        vendido: 0,
        devido: 0,
        pago: 0,
      })
    byPartner.get(key)!.vendido += Number(sale.total)
  }
  for (const p of payouts ?? []) {
    const partner = Array.isArray(p.partner) ? p.partner[0] : p.partner
    const key = p.partner_id
    if (!byPartner.has(key))
      byPartner.set(key, {
        name: partner?.name ?? "—",
        vendido: 0,
        devido: 0,
        pago: 0,
      })
    const row = byPartner.get(key)!
    if (p.status === "pago") row.pago += Number(p.amount_due)
    else if (p.status === "pendente") row.devido += Number(p.amount_due)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Relatórios</h1>
        <p className="text-muted-foreground text-sm">
          DRE simplificado e visão por parceiro — mês corrente.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>DRE simplificado (mês)</CardTitle>
            <CardDescription>
              Apenas vendas com status &quot;concluída&quot;.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="divide-y text-sm">
              <Item label="Receita bruta" value={formatBRL(receita)} />
              <Item label="(-) Descontos" value={formatBRL(descontos)} />
              <Item
                label="(=) Receita líquida"
                value={formatBRL(receita - descontos)}
                bold
              />
              <Item label="(-) Custos das vendas" value={formatBRL(custoTotal)} />
              <Item
                label="(-) Repasses a parceiros"
                value={formatBRL(lucroParceirosPagar)}
              />
              <Item
                label="(=) Lucro líquido"
                value={formatBRL(lucroLiquido)}
                bold
                className="text-emerald-600 dark:text-emerald-400"
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Receita por canal</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y text-sm">
              <Item label="Próprio" value={formatBRL(receitaProprio)} />
              <Item label="Parceiros" value={formatBRL(receitaParceiro)} />
              <Item label="Total" value={formatBRL(receita)} bold />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Por parceiro (mês)</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Parceiro</TableHead>
                <TableHead className="text-right">Vendido</TableHead>
                <TableHead className="text-right">Devido</TableHead>
                <TableHead className="text-right">Pago</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byPartner.size === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-muted-foreground py-8 text-center text-sm"
                  >
                    Sem vendas de parceiros no mês.
                  </TableCell>
                </TableRow>
              )}
              {Array.from(byPartner.values())
                .sort((a, b) => b.vendido - a.vendido)
                .map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-right">
                      {formatBRL(r.vendido)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(r.devido)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatBRL(r.pago)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function Item({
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
      className={`flex items-center justify-between py-2 ${
        bold ? "font-semibold" : ""
      } ${className ?? ""}`}
    >
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
