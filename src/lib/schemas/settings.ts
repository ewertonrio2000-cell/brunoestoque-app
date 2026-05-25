import { z } from "zod"

export const appSettingsSchema = z.object({
  business_name: z.string().min(1, "Nome do negócio obrigatório").max(120),
  business_phone: z.string().max(20).optional().or(z.literal("")),
  business_address: z.string().max(300).optional().or(z.literal("")),
  receipt_footer: z.string().max(500).optional().or(z.literal("")),
  whatsapp_template_sale: z
    .string()
    .min(20, "Template muito curto")
    .max(2000),
  whatsapp_template_return: z
    .string()
    .min(20, "Template muito curto")
    .max(2000),
})

export const markPayoutPaidSchema = z.object({
  payout_id: z.string().uuid(),
  notes: z.string().max(500).optional().or(z.literal("")),
})

export type AppSettingsInput = z.infer<typeof appSettingsSchema>
export type MarkPayoutPaidInput = z.infer<typeof markPayoutPaidSchema>
