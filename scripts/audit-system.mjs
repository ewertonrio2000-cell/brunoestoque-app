/**
 * Auditoria de consistência do sistema.
 * Verifica regras de negócio críticas no banco:
 *  1. sale.subtotal == sum(sale_items.line_total)
 *  2. sale.total == sale.subtotal - sale.discount
 *  3. sale_items.line_total == unit_price * quantity
 *  4. sale_items.unit_price == cost + partner_profit + my_profit
 *  5. partner_payouts.amount_due == sum((cost+partner_profit)*qty) dos itens
 *  6. inventory.quantity >= 0
 *  7. products.sale_price == cost + partner_profit + my_profit (GENERATED)
 */
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

const round2 = (n) => Math.round(Number(n) * 100) / 100
const eq = (a, b) => Math.abs(round2(a) - round2(b)) < 0.005

let errors = 0
let checks = 0
const report = (ok, msg) => {
  checks++
  if (!ok) {
    errors++
    console.log(`  ❌ ${msg}`)
  }
}

console.log("📋 Auditoria do sistema\n")

// ===== 1-4. Sales + sale_items =====
console.log("→ Vendas e itens")
const { data: sales } = await supabase
  .from("sales")
  .select(
    `id, sale_number, channel, subtotal, discount, total,
     sale_items ( quantity, unit_cost, unit_partner_profit, unit_my_profit, unit_price, line_total )`,
  )

for (const s of sales ?? []) {
  const itemsSum = (s.sale_items ?? []).reduce(
    (acc, it) => acc + Number(it.line_total),
    0,
  )
  report(
    eq(s.subtotal, itemsSum),
    `Venda #${s.sale_number}: subtotal ${s.subtotal} ≠ Σ line_total ${itemsSum.toFixed(2)}`,
  )
  report(
    eq(s.total, Number(s.subtotal) - Number(s.discount)),
    `Venda #${s.sale_number}: total ${s.total} ≠ subtotal - discount`,
  )

  for (const it of s.sale_items ?? []) {
    const expectedLine = round2(Number(it.unit_price) * it.quantity)
    report(
      eq(it.line_total, expectedLine),
      `Venda #${s.sale_number} item: line_total ${it.line_total} ≠ unit_price × qty`,
    )
    const expectedUnit = round2(
      Number(it.unit_cost) +
        Number(it.unit_partner_profit) +
        Number(it.unit_my_profit),
    )
    report(
      eq(it.unit_price, expectedUnit),
      `Venda #${s.sale_number} item: unit_price ${it.unit_price} ≠ cost+partner+my`,
    )
  }
}
console.log(`  ${sales?.length ?? 0} vendas conferidas`)

// ===== 5. Partner payouts =====
console.log("→ Repasses")
const { data: payouts } = await supabase
  .from("partner_payouts")
  .select(
    `id, amount_due, sale_id, status,
     sale:sales ( sale_number,
       sale_items ( quantity, unit_cost, unit_partner_profit ) )`,
  )

for (const p of payouts ?? []) {
  const sale = Array.isArray(p.sale) ? p.sale[0] : p.sale
  if (!sale) continue
  const expected = (sale.sale_items ?? []).reduce(
    (acc, it) =>
      acc +
      (Number(it.unit_cost) + Number(it.unit_partner_profit)) * it.quantity,
    0,
  )
  report(
    eq(p.amount_due, expected),
    `Repasse venda #${sale.sale_number}: amount_due ${p.amount_due} ≠ Σ(cost+partner_profit)×qty = ${expected.toFixed(2)}`,
  )
}
console.log(`  ${payouts?.length ?? 0} repasses conferidos`)

// ===== 6. Inventory não-negativo =====
console.log("→ Inventário")
const { data: inv } = await supabase
  .from("inventory")
  .select("product_id, quantity")
for (const i of inv ?? []) {
  report(
    i.quantity >= 0,
    `Produto ${i.product_id}: quantity ${i.quantity} é negativo`,
  )
}
console.log(`  ${inv?.length ?? 0} registros de inventário conferidos`)

// ===== 7. products.sale_price == cost+partner_profit+my_profit =====
console.log("→ Produtos (preço gerado)")
const { data: products } = await supabase
  .from("products")
  .select("id, name, cost, partner_profit, my_profit, sale_price")
for (const p of products ?? []) {
  const expected = round2(
    Number(p.cost) + Number(p.partner_profit) + Number(p.my_profit),
  )
  report(
    eq(p.sale_price, expected),
    `Produto "${p.name}": sale_price ${p.sale_price} ≠ ${expected.toFixed(2)}`,
  )
}
console.log(`  ${products?.length ?? 0} produtos conferidos`)

// ===== Resumo =====
console.log("")
console.log("═".repeat(50))
if (errors === 0) {
  console.log(`✅ ${checks} checagens OK — sistema consistente`)
} else {
  console.log(`❌ ${errors} de ${checks} checagens FALHARAM`)
  process.exit(1)
}
