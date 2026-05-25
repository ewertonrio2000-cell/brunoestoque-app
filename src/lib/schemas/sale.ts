import { z } from "zod"

export const saleItemInputSchema = z.object({
  product_id: z.string().uuid(),
  quantity: z.coerce.number().int().positive("Quantidade deve ser maior que 0"),
})

const moneySchema = z.coerce.number().nonnegative()

const baseSale = z.object({
  customer_name: z.string().max(120).optional().or(z.literal("")),
  payment_method: z.enum([
    "dinheiro",
    "pix",
    "credito",
    "debito",
    "outros",
  ]),
  discount: moneySchema.default(0),
  notes: z.string().max(500).optional().or(z.literal("")),
  items: z.array(saleItemInputSchema).min(1, "Adicione ao menos um item"),
})

export const ownSaleSchema = baseSale.extend({
  channel: z.literal("proprio"),
  partner_id: z.null().optional(),
})

export const partnerSaleSchema = baseSale.extend({
  channel: z.literal("parceiro"),
  partner_id: z.string().uuid("Selecione um parceiro"),
})

export const saleSchema = z.discriminatedUnion("channel", [
  ownSaleSchema,
  partnerSaleSchema,
])

export const revertSaleSchema = z.object({
  sale_id: z.string().uuid(),
  reason: z.string().min(3, "Motivo obrigatório (mínimo 3 caracteres)").max(500),
  as_cancellation: z.boolean().default(false),
})

export type SaleItemInput = z.infer<typeof saleItemInputSchema>
export type SaleInput = z.infer<typeof saleSchema>
export type RevertSaleInput = z.infer<typeof revertSaleSchema>
