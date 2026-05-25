import { describe, expect, it } from "vitest"

import { groupProducts, type ProductLot } from "@/lib/product-groups"

const lot = (over: Partial<ProductLot>): ProductLot => ({
  id: over.id ?? Math.random().toString(),
  name: over.name ?? "Produto",
  group_id: over.group_id ?? "g1",
  cost: over.cost ?? 0,
  sale_price: over.sale_price ?? 0,
  partner_profit: over.partner_profit ?? 0,
  my_profit: over.my_profit ?? 0,
  quantity: over.quantity ?? 0,
  active: over.active ?? true,
})

describe("groupProducts", () => {
  it("agrupa por group_id", () => {
    const r = groupProducts([
      lot({ group_id: "a", quantity: 10 }),
      lot({ group_id: "a", quantity: 5 }),
      lot({ group_id: "b", quantity: 20 }),
    ])
    expect(r).toHaveLength(2)
    const a = r.find((g) => g.group_id === "a")!
    expect(a.totalQty).toBe(15)
    expect(a.hasMultipleLots).toBe(true)
  })

  it("média ponderada do cenário do usuário: 30un a 45/80 + 30un a 50/90", () => {
    const r = groupProducts([
      lot({ group_id: "g", cost: 45, sale_price: 80, quantity: 30 }),
      lot({ group_id: "g", cost: 50, sale_price: 90, quantity: 30 }),
    ])
    expect(r).toHaveLength(1)
    const g = r[0]
    expect(g.totalQty).toBe(60)
    expect(g.avgCost).toBeCloseTo(47.5, 2)
    expect(g.avgSalePrice).toBeCloseTo(85, 2)
  })

  it("pondera pelas quantidades quando lotes têm tamanhos diferentes", () => {
    // 10un custo 100 + 90un custo 50 → média = (100*10 + 50*90)/100 = 55
    const r = groupProducts([
      lot({ group_id: "x", cost: 100, quantity: 10 }),
      lot({ group_id: "x", cost: 50, quantity: 90 }),
    ])
    expect(r[0].avgCost).toBeCloseTo(55, 2)
  })

  it("quando estoque total é 0, usa média aritmética", () => {
    const r = groupProducts([
      lot({ group_id: "z", cost: 10, quantity: 0 }),
      lot({ group_id: "z", cost: 30, quantity: 0 }),
    ])
    expect(r[0].avgCost).toBeCloseTo(20, 2)
    expect(r[0].totalQty).toBe(0)
  })

  it("hasMultipleLots = false para grupo com 1 lote só", () => {
    const r = groupProducts([lot({ group_id: "solo", quantity: 5 })])
    expect(r[0].hasMultipleLots).toBe(false)
  })
})
