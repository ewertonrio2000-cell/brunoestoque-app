import { describe, expect, it } from "vitest"

/**
 * Replica a lógica de cálculo do PDV para garantir consistência
 * entre frontend e backend (RPC create_sale).
 */
function computeSaleTotals(
  items: Array<{
    cost: number
    partner_profit: number
    my_profit: number
    quantity: number
  }>,
  discount = 0,
  channel: "proprio" | "parceiro" = "proprio",
) {
  let subtotal = 0
  let amountDue = 0
  let myProfitSum = 0
  for (const it of items) {
    const unitPrice = it.cost + it.partner_profit + it.my_profit
    subtotal += unitPrice * it.quantity
    myProfitSum += it.my_profit * it.quantity
    if (channel === "parceiro") {
      amountDue += (it.cost + it.partner_profit) * it.quantity
    }
  }
  const total = Math.max(0, subtotal - discount)
  return { subtotal, total, amountDue, myProfitSum }
}

describe("computeSaleTotals", () => {
  it("calcula subtotal e total simples (próprio, sem desconto)", () => {
    const r = computeSaleTotals(
      [{ cost: 10, partner_profit: 0, my_profit: 5, quantity: 2 }],
      0,
      "proprio",
    )
    expect(r.subtotal).toBe(30)
    expect(r.total).toBe(30)
    expect(r.amountDue).toBe(0)
    expect(r.myProfitSum).toBe(10)
  })

  it("aplica desconto sem deixar negativo", () => {
    const r = computeSaleTotals(
      [{ cost: 10, partner_profit: 0, my_profit: 5, quantity: 1 }],
      100,
    )
    expect(r.total).toBe(0)
  })

  it("calcula amount_due em vendas de parceiro (cost + partner_profit) * qty", () => {
    const r = computeSaleTotals(
      [
        { cost: 45, partner_profit: 15, my_profit: 20, quantity: 2 },
        { cost: 10, partner_profit: 5, my_profit: 5, quantity: 3 },
      ],
      0,
      "parceiro",
    )
    expect(r.amountDue).toBe((45 + 15) * 2 + (10 + 5) * 3)
    expect(r.subtotal).toBe(80 * 2 + 20 * 3)
    expect(r.myProfitSum).toBe(20 * 2 + 5 * 3)
  })

  it("nunca produz amount_due para canal próprio", () => {
    const r = computeSaleTotals(
      [{ cost: 50, partner_profit: 0, my_profit: 30, quantity: 1 }],
      0,
      "proprio",
    )
    expect(r.amountDue).toBe(0)
  })
})
