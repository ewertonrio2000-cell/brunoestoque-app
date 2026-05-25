import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Printer } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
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
import {
  formatBRL,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
  SALE_STATUS_LABELS,
  WHATSAPP_STATUS_LABELS,
} from "@/lib/format"

import { RevertSaleDialog } from "./revert-sale-dialog"
import { ResendWhatsappButton } from "./resend-whatsapp-button"

export default async function SaleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ nova?: string }>
}) {
  const { id } = await params
  const sp = await searchParams
  const user = await requireUser()
  const supabase = await createClient()

  const { data: sale } = await supabase
    .from("sales")
    .select(
      `*,
       partner:partners ( id, name, whatsapp_phone ),
       sale_items (
         id, quantity, unit_cost, unit_partner_profit, unit_my_profit, unit_price, line_total,
         product:products ( id, name )
       ),
       payout:partner_payouts ( id, amount_due, status, paid_at ),
       notifications:whatsapp_notifications ( id, status, sent_at, error_message )
      `,
    )
    .eq("id", id)
    .single()

  if (!sale) notFound()

  const partner = Array.isArray(sale.partner) ? sale.partner[0] : sale.partner
  const payout = Array.isArray(sale.payout) ? sale.payout[0] : sale.payout
  const notifications = (sale.notifications ?? []) as Array<{
    id: string
    status: keyof typeof WHATSAPP_STATUS_LABELS
    sent_at: string | null
    error_message: string | null
  }>

  const canRevert =
    sale.status === "concluida" &&
    (user.profile.role === "owner" || user.profile.role === "staff")

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/vendas">
            <ArrowLeft className="size-4" />
            Voltar para vendas
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Venda #{sale.sale_number}{" "}
            <Badge
              variant={
                sale.status === "concluida"
                  ? "secondary"
                  : sale.status === "devolvida"
                    ? "outline"
                    : "destructive"
              }
              className="ml-2 align-middle"
            >
              {SALE_STATUS_LABELS[sale.status]}
            </Badge>
          </h1>
          <p className="text-muted-foreground text-sm">
            {formatDateTime(sale.created_at)}
          </p>
          {sp.nova && (
            <p className="mt-2 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
              ✓ Venda registrada com sucesso.
              {sale.channel === "parceiro" && " WhatsApp enviado ao parceiro."}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/vendas/${id}/recibo`} target="_blank">
              <Printer className="size-4" />
              Recibo
            </Link>
          </Button>
          {canRevert && <RevertSaleDialog saleId={sale.id} />}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Itens da venda</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead className="text-right">Unit.</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(sale.sale_items ?? []).map(
                  (it: {
                    id: string
                    quantity: number
                    unit_price: number
                    line_total: number
                    unit_cost: number
                    unit_partner_profit: number
                    unit_my_profit: number
                    product:
                      | { name: string }
                      | { name: string }[]
                      | null
                  }) => {
                    const prod = Array.isArray(it.product)
                      ? it.product[0]
                      : it.product
                    return (
                      <TableRow key={it.id}>
                        <TableCell>
                          <div className="font-medium">
                            {prod?.name ?? "Produto removido"}
                          </div>
                          {sale.channel === "parceiro" && (
                            <div className="text-muted-foreground text-xs">
                              {formatBRL(it.unit_cost)} +{" "}
                              {formatBRL(it.unit_partner_profit)} +{" "}
                              {formatBRL(it.unit_my_profit)}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {it.quantity}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatBRL(it.unit_price)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatBRL(it.line_total)}
                        </TableCell>
                      </TableRow>
                    )
                  },
                )}
              </TableBody>
            </Table>

            <div className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
              <Row label="Subtotal" value={formatBRL(sale.subtotal)} />
              {Number(sale.discount) > 0 && (
                <Row
                  label="Desconto"
                  value={`- ${formatBRL(sale.discount)}`}
                />
              )}
              <Separator className="my-2" />
              <Row
                label="Total"
                value={formatBRL(sale.total)}
                className="text-base font-semibold"
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Detalhes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row
                label="Canal"
                value={sale.channel === "proprio" ? "Próprio" : "Parceiro"}
              />
              {partner && (
                <Row
                  label="Parceiro"
                  value={partner.name}
                  link={`/estoque/parceiros/${partner.id}`}
                />
              )}
              {sale.customer_name && (
                <Row label="Cliente" value={sale.customer_name} />
              )}
              <Row
                label="Pagamento"
                value={PAYMENT_METHOD_LABELS[sale.payment_method]}
              />
            </CardContent>
          </Card>

          {payout && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Repasse</CardTitle>
                <CardDescription>Valor devido ao parceiro</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Row label="Valor" value={formatBRL(payout.amount_due)} />
                <Row
                  label="Status"
                  value={
                    payout.status === "pago"
                      ? "Pago"
                      : payout.status === "cancelado"
                        ? "Cancelado"
                        : "Pendente"
                  }
                />
                {payout.paid_at && (
                  <Row label="Pago em" value={formatDateTime(payout.paid_at)} />
                )}
              </CardContent>
            </Card>
          )}

          {sale.channel === "parceiro" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">WhatsApp</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {notifications.length === 0 ? (
                  <p className="text-muted-foreground">Sem notificação.</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="flex items-center justify-between">
                      <span>
                        <Badge
                          variant={
                            n.status === "enviado" ||
                            n.status === "reenviado"
                              ? "secondary"
                              : n.status === "falhou"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {WHATSAPP_STATUS_LABELS[n.status]}
                        </Badge>
                        {n.sent_at && (
                          <span className="text-muted-foreground ml-2 text-xs">
                            {formatDateTime(n.sent_at)}
                          </span>
                        )}
                      </span>
                      {(n.status === "falhou" || n.status === "pendente") && (
                        <ResendWhatsappButton notificationId={n.id} />
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {sale.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Observações</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-muted-foreground font-sans text-xs whitespace-pre-wrap">
                  {sale.notes}
                </pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  className,
  link,
}: {
  label: string
  value: string
  className?: string
  link?: string
}) {
  return (
    <div className={`flex items-center justify-between ${className ?? ""}`}>
      <span className="text-muted-foreground">{label}</span>
      {link ? (
        <Link href={link} className="hover:underline">
          {value}
        </Link>
      ) : (
        <span>{value}</span>
      )}
    </div>
  )
}
