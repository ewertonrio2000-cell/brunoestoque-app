import { describe, expect, it } from "vitest"

import { renderWhatsappTemplate } from "@/lib/whatsapp/template"

const baseVars = {
  partner_name: "Loja do Elias",
  sale_number: 42,
  data_hora: new Date("2026-05-19T14:30:00Z"),
  items: [
    { name: "Mouse Pro", quantity: 1, unit_price: 80 },
    { name: "Mouse Pad", quantity: 2, unit_price: 25 },
  ],
  amount_due: 110,
  payment_method: "pix" as const,
  customer_name: "João",
  reason: null,
}

describe("renderWhatsappTemplate", () => {
  it("substitui variáveis simples", () => {
    const out = renderWhatsappTemplate(
      "Pedido #{sale_number} de {partner_name}",
      baseVars,
    )
    expect(out).toContain("#42")
    expect(out).toContain("Loja do Elias")
  })

  it("renderiza lista de itens com quantidade e preço", () => {
    const out = renderWhatsappTemplate("{itens}", baseVars)
    expect(out).toContain("1x Mouse Pro")
    expect(out).toContain("2x Mouse Pad")
    expect(out).toMatch(/R\$\s?80,00/)
  })

  it("formata payment_method por label", () => {
    const out = renderWhatsappTemplate("{payment_method}", baseVars)
    expect(out).toBe("PIX")
  })

  it("mantém variáveis desconhecidas como texto", () => {
    const out = renderWhatsappTemplate("Olá {foo}", baseVars)
    expect(out).toBe("Olá {foo}")
  })

  it("substitui reason quando informado", () => {
    const out = renderWhatsappTemplate("Motivo: {reason}", {
      ...baseVars,
      reason: "Cliente desistiu",
    })
    expect(out).toBe("Motivo: Cliente desistiu")
  })

  it("usa — para customer_name nulo", () => {
    const out = renderWhatsappTemplate("Cliente: {customer_name}", {
      ...baseVars,
      customer_name: null,
    })
    expect(out).toBe("Cliente: —")
  })
})
