import { notFound } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import {
  formatBRL,
  formatDateTime,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format"

import { PrintButton } from "./print-button"

export default async function ReciboPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  await requireUser()
  const supabase = await createClient()

  const [{ data: sale }, { data: settings }] = await Promise.all([
    supabase
      .from("sales")
      .select(
        `*,
         partner:partners ( name ),
         sale_items (
           id, quantity, unit_price, line_total,
           product:products ( name )
         )`,
      )
      .eq("id", id)
      .single(),
    supabase
      .from("app_settings")
      .select("business_name, business_phone, business_address, receipt_footer")
      .eq("id", 1)
      .single(),
  ])

  if (!sale) notFound()

  const partner = Array.isArray(sale.partner) ? sale.partner[0] : sale.partner

  return (
    <>
      <PrintButton />
      <div className="receipt mx-auto max-w-md p-6 print:p-0">
        <header className="mb-4 text-center">
          <h1 className="text-xl font-bold">
            {settings?.business_name ?? "Loja"}
          </h1>
          {settings?.business_phone && (
            <p className="text-sm">{settings.business_phone}</p>
          )}
          {settings?.business_address && (
            <p className="text-xs">{settings.business_address}</p>
          )}
        </header>

        <div className="border-y border-dashed py-2 text-center">
          <p className="font-semibold">PEDIDO #{sale.sale_number}</p>
          <p className="text-xs">{formatDateTime(sale.created_at)}</p>
        </div>

        {partner && (
          <p className="mt-2 text-xs">
            Parceiro: <strong>{partner.name}</strong>
          </p>
        )}
        {sale.customer_name && (
          <p className="text-xs">
            Cliente: <strong>{sale.customer_name}</strong>
          </p>
        )}

        <table className="mt-3 w-full text-xs">
          <thead className="border-b border-dashed">
            <tr>
              <th className="text-left">Item</th>
              <th className="text-right">Qtd</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(sale.sale_items ?? []).map(
              (it: {
                id: string
                quantity: number
                unit_price: number
                line_total: number
                product:
                  | { name: string }
                  | { name: string }[]
                  | null
              }) => {
                const prod = Array.isArray(it.product) ? it.product[0] : it.product
                return (
                  <tr key={it.id} className="align-top">
                    <td className="py-1">
                      <div>{prod?.name ?? "—"}</div>
                      <div className="text-muted-foreground">
                        {formatBRL(it.unit_price)} cada
                      </div>
                    </td>
                    <td className="text-right">{it.quantity}</td>
                    <td className="text-right">{formatBRL(it.line_total)}</td>
                  </tr>
                )
              },
            )}
          </tbody>
        </table>

        <div className="mt-3 space-y-1 border-t border-dashed pt-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatBRL(sale.subtotal)}</span>
          </div>
          {Number(sale.discount) > 0 && (
            <div className="flex justify-between">
              <span>Desconto</span>
              <span>- {formatBRL(sale.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-dashed pt-1 text-base font-bold">
            <span>TOTAL</span>
            <span>{formatBRL(sale.total)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span>Pagamento</span>
            <span>{PAYMENT_METHOD_LABELS[sale.payment_method]}</span>
          </div>
        </div>

        {settings?.receipt_footer && (
          <p className="mt-4 text-center text-xs italic">
            {settings.receipt_footer}
          </p>
        )}
      </div>

      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 4mm; }
          body { background: white; }
          .receipt { font-family: ui-monospace, "SF Mono", monospace; }
        }
      `}</style>
    </>
  )
}
