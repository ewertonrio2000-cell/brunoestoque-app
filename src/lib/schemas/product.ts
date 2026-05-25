import { z } from "zod"

const money = z.coerce
  .number({ message: "Valor inválido" })
  .nonnegative("Valor não pode ser negativo")
  .max(99999999.99, "Valor muito alto")

const percentage = z.coerce
  .number({ message: "Porcentagem inválida" })
  .min(0, "Porcentagem deve ser ≥ 0")
  .max(100, "Porcentagem deve ser ≤ 100")

const baseProduct = z.object({
  name: z.string().min(2, "Nome obrigatório").max(120),
  description: z.string().max(500).optional().or(z.literal("")),
  category: z.string().max(60).optional().or(z.literal("")),
  cost: money,
  sale_price: money,
  initial_stock: z.coerce.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
})

const validateMargin = (data: { cost: number; sale_price: number }, ctx: z.RefinementCtx) => {
  if (data.sale_price < data.cost) {
    ctx.addIssue({
      code: "custom",
      message: "Valor final não pode ser menor que o custo",
      path: ["sale_price"],
    })
  }
}

export const ownProductSchema = baseProduct
  .extend({
    source: z.literal("own"),
    partner_id: z.null().optional(),
  })
  .superRefine(validateMargin)

export const partnerProductSchema = baseProduct
  .extend({
    source: z.literal("partner"),
    partner_id: z.string().uuid("Parceiro obrigatório"),
    my_percentage: percentage,
  })
  .superRefine(validateMargin)

export const productSchema = z.discriminatedUnion("source", [
  ownProductSchema,
  partnerProductSchema,
])

export const productUpdateSchema = z.object({ id: z.string().uuid() }).and(productSchema)

export const stockAdjustmentSchema = z.object({
  product_id: z.string().uuid(),
  delta: z.coerce
    .number({ message: "Quantidade inválida" })
    .int("Quantidade deve ser número inteiro")
    .refine((v) => v !== 0, "Quantidade não pode ser zero"),
  type: z.enum(["entrada", "ajuste", "perda"]),
  reason: z.string().min(2, "Motivo obrigatório").max(200),
})

export type ProductInput = z.infer<typeof productSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>

/**
 * Decompõe (cost, sale_price, my_percentage) em (cost, partner_profit, my_profit).
 * Para canal próprio, my_percentage é ignorado (vira 100% pra mim).
 */
export function decomposePrice(args: {
  source: "own" | "partner"
  cost: number
  sale_price: number
  my_percentage?: number
}): { cost: number; partner_profit: number; my_profit: number } {
  const totalProfit = Math.max(0, args.sale_price - args.cost)
  if (args.source === "own") {
    return { cost: args.cost, partner_profit: 0, my_profit: totalProfit }
  }
  const pct = Math.max(0, Math.min(100, args.my_percentage ?? 0))
  // Trabalha em centavos para evitar drift de ponto flutuante
  const totalCents = Math.round(totalProfit * 100)
  const myCents = Math.round((totalCents * pct) / 100)
  const partnerCents = totalCents - myCents
  return {
    cost: args.cost,
    my_profit: myCents / 100,
    partner_profit: partnerCents / 100,
  }
}
