import { describe, expect, it } from "vitest"

import { formatBRL, formatPhoneBR, toE164BR } from "@/lib/format"

describe("formatBRL", () => {
  it("formata números positivos", () => {
    expect(formatBRL(1234.56)).toMatch(/1\.234,56/)
  })

  it("retorna R$ 0,00 para nulos e inválidos", () => {
    expect(formatBRL(null)).toMatch(/0,00/)
    expect(formatBRL(undefined)).toMatch(/0,00/)
    expect(formatBRL("xyz")).toMatch(/0,00/)
  })

  it("aceita strings numéricas", () => {
    expect(formatBRL("99.90")).toMatch(/99,90/)
  })
})

describe("toE164BR", () => {
  it("converte celular de 11 dígitos", () => {
    expect(toE164BR("21999990001")).toBe("+5521999990001")
    expect(toE164BR("(21) 99999-0001")).toBe("+5521999990001")
  })

  it("aceita já em E.164", () => {
    expect(toE164BR("+5521999990001")).toBe("+5521999990001")
  })

  it("retorna null para inválido", () => {
    expect(toE164BR("123")).toBeNull()
    expect(toE164BR(null)).toBeNull()
    expect(toE164BR("")).toBeNull()
  })
})

describe("formatPhoneBR", () => {
  it("formata E.164 BR celular", () => {
    expect(formatPhoneBR("+5521999990001")).toBe("+55 (21) 99999-0001")
  })

  it("retorna — para nulo", () => {
    expect(formatPhoneBR(null)).toBe("—")
    expect(formatPhoneBR(undefined)).toBe("—")
  })
})
