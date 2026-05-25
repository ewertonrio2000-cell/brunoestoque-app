import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
})

export const resetPasswordSchema = z.object({
  email: z.string().email("E-mail inválido"),
})

export const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Senha deve ter pelo menos 8 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem",
    path: ["confirmPassword"],
  })

export const inviteStaffSchema = z.object({
  email: z.string().email("E-mail inválido"),
  full_name: z.string().min(2, "Nome obrigatório"),
  role: z.enum(["staff", "viewer"]),
})

export type LoginInput = z.infer<typeof loginSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>
export type InviteStaffInput = z.infer<typeof inviteStaffSchema>
