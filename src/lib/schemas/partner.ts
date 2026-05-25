import { z } from "zod"

import { toE164BR } from "@/lib/format"

const phoneSchema = z
  .string()
  .min(1, "Telefone obrigatório")
  .transform((val) => toE164BR(val) ?? val)
  .refine((val) => /^\+[1-9][0-9]{6,14}$/.test(val), {
    message: "Telefone inválido. Use o formato (21) 99999-9999",
  })

const optionalPhoneSchema = z
  .string()
  .transform((val) => (val ? (toE164BR(val) ?? val) : ""))
  .refine((val) => val === "" || /^\+[1-9][0-9]{6,14}$/.test(val), {
    message: "Telefone inválido. Use o formato (21) 99999-9999",
  })
  .optional()

export const partnerSchema = z.object({
  name: z.string().min(2, "Nome obrigatório").max(100),
  contact_name: z.string().max(100).optional().or(z.literal("")),
  whatsapp_phone: phoneSchema,
  email: z
    .string()
    .email("E-mail inválido")
    .optional()
    .or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
  active: z.boolean().default(true),
})

export const partnerUpdateSchema = partnerSchema.extend({
  id: z.string().uuid(),
  whatsapp_phone: optionalPhoneSchema,
})

export type PartnerInput = z.infer<typeof partnerSchema>
export type PartnerUpdateInput = z.infer<typeof partnerUpdateSchema>
