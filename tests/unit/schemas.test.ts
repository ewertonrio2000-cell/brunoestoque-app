import { describe, expect, it } from "vitest"

import { partnerSchema } from "@/lib/schemas/partner"
import {
  decomposePrice,
  productSchema,
  stockAdjustmentSchema,
} from "@/lib/schemas/product"
import { saleSchema } from "@/lib/schemas/sale"

describe("partnerSchema", () => {
  it("aceita dados válidos", () => {
    const r = partnerSchema.safeParse({
      name: "Loja do Elias",
      whatsapp_phone: "(21) 99999-0001",
      contact_name: "",
      email: "",
      notes: "",
      active: true,
    })
    expect(r.success).toBe(true)
    if (r.success) expect(r.data.whatsapp_phone).toBe("+5521999990001")
  })

  it("rejeita telefone inválido", () => {
    const r = partnerSchema.safeParse({
      name: "X",
      whatsapp_phone: "123",
    })
    expect(r.success).toBe(false)
  })
})

describe("productSchema", () => {
  it("produto próprio: aceita custo + valor final", () => {
    const r = productSchema.safeParse({
      source: "own",
      name: "Camiseta",
      cost: 10,
      sale_price: 25,
      initial_stock: 10,
      active: true,
    })
    expect(r.success).toBe(true)
  })

  it("produto de parceiro: exige partner_id e my_percentage", () => {
    const ok = productSchema.safeParse({
      source: "partner",
      partner_id: "00000000-0000-0000-0000-000000000000",
      name: "Mouse",
      cost: 30,
      sale_price: 60,
      my_percentage: 40,
      initial_stock: 5,
      active: true,
    })
    expect(ok.success).toBe(true)

    const missingPct = productSchema.safeParse({
      source: "partner",
      partner_id: "00000000-0000-0000-0000-000000000000",
      name: "Mouse",
      cost: 30,
      sale_price: 60,
      initial_stock: 5,
      active: true,
    })
    expect(missingPct.success).toBe(false)
  })

  it("rejeita valor final menor que custo", () => {
    const r = productSchema.safeParse({
      source: "own",
      name: "X",
      cost: 50,
      sale_price: 30,
      initial_stock: 0,
      active: true,
    })
    expect(r.success).toBe(false)
  })

  it("rejeita custos negativos", () => {
    const r = productSchema.safeParse({
      source: "own",
      name: "X",
      cost: -1,
      sale_price: 5,
      initial_stock: 0,
      active: true,
    })
    expect(r.success).toBe(false)
  })
})

describe("decomposePrice", () => {
  it("produto próprio: meu lucro = valor final - custo", () => {
    const r = decomposePrice({ source: "own", cost: 10, sale_price: 30 })
    expect(r.cost).toBe(10)
    expect(r.partner_profit).toBe(0)
    expect(r.my_profit).toBe(20)
  })

  it("produto parceiro com 30%: divide o lucro corretamente", () => {
    const r = decomposePrice({
      source: "partner",
      cost: 100,
      sale_price: 200,
      my_percentage: 30,
    })
    expect(r.cost).toBe(100)
    expect(r.my_profit).toBe(30)
    expect(r.partner_profit).toBe(70)
  })

  it("produto parceiro com 0%: tudo para o parceiro", () => {
    const r = decomposePrice({
      source: "partner",
      cost: 50,
      sale_price: 80,
      my_percentage: 0,
    })
    expect(r.my_profit).toBe(0)
    expect(r.partner_profit).toBe(30)
  })

  it("produto parceiro com 100%: tudo para mim", () => {
    const r = decomposePrice({
      source: "partner",
      cost: 50,
      sale_price: 80,
      my_percentage: 100,
    })
    expect(r.my_profit).toBe(30)
    expect(r.partner_profit).toBe(0)
  })

  it("centavos: arredonda corretamente sem perder valor", () => {
    const r = decomposePrice({
      source: "partner",
      cost: 0,
      sale_price: 10,
      my_percentage: 33.33,
    })
    expect(r.my_profit + r.partner_profit).toBeCloseTo(10, 2)
  })

  it("sale_price < cost: lucro total zero", () => {
    const r = decomposePrice({
      source: "partner",
      cost: 100,
      sale_price: 80,
      my_percentage: 50,
    })
    expect(r.my_profit).toBe(0)
    expect(r.partner_profit).toBe(0)
  })
})

describe("stockAdjustmentSchema", () => {
  it("rejeita delta zero", () => {
    const r = stockAdjustmentSchema.safeParse({
      product_id: "00000000-0000-0000-0000-000000000000",
      delta: 0,
      type: "entrada",
      reason: "teste",
    })
    expect(r.success).toBe(false)
  })

  it("aceita delta positivo para entrada", () => {
    const r = stockAdjustmentSchema.safeParse({
      product_id: "00000000-0000-0000-0000-000000000000",
      delta: 5,
      type: "entrada",
      reason: "compra fornecedor",
    })
    expect(r.success).toBe(true)
  })
})

describe("saleSchema", () => {
  it("venda própria sem partner_id", () => {
    const r = saleSchema.safeParse({
      channel: "proprio",
      payment_method: "pix",
      items: [
        { product_id: "00000000-0000-0000-0000-000000000000", quantity: 1 },
      ],
    })
    expect(r.success).toBe(true)
  })

  it("venda de parceiro exige partner_id", () => {
    const r = saleSchema.safeParse({
      channel: "parceiro",
      payment_method: "pix",
      items: [
        { product_id: "00000000-0000-0000-0000-000000000000", quantity: 1 },
      ],
    })
    expect(r.success).toBe(false)
  })

  it("rejeita carrinho vazio", () => {
    const r = saleSchema.safeParse({
      channel: "proprio",
      payment_method: "pix",
      items: [],
    })
    expect(r.success).toBe(false)
  })
})
