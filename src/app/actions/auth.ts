"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireRole } from "@/lib/auth"
import { ok, fail, failFromZod, type ActionResult } from "@/lib/action-result"
import {
  loginSchema,
  resetPasswordSchema,
  updatePasswordSchema,
  inviteStaffSchema,
} from "@/lib/schemas/auth"
import { env } from "@/lib/env"

export async function loginAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    return fail(
      error.message.includes("Invalid login")
        ? "E-mail ou senha incorretos"
        : error.message,
    )
  }

  const redirectTo = (formData.get("redirectTo") as string) || "/dashboard"
  return ok({ redirectTo })
}

export async function logoutAction(): Promise<never> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function requestPasswordResetAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = resetPasswordSchema.safeParse({
    email: formData.get("email"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${env.NEXT_PUBLIC_APP_URL}/atualizar-senha`,
    },
  )

  if (error) return fail(error.message)
  return ok(null, "E-mail de recuperação enviado")
}

export async function updatePasswordAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  })

  if (error) return fail(error.message)
  return ok(null, "Senha atualizada com sucesso")
}

export async function inviteStaffAction(
  _prev: unknown,
  formData: FormData,
): Promise<ActionResult<null>> {
  await requireRole(["owner"])

  const parsed = inviteStaffSchema.safeParse({
    email: formData.get("email"),
    full_name: formData.get("full_name"),
    role: formData.get("role"),
  })
  if (!parsed.success) return failFromZod(parsed.error)

  const admin = createAdminClient()
  const { error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
    data: {
      full_name: parsed.data.full_name,
      role: parsed.data.role,
    },
    redirectTo: `${env.NEXT_PUBLIC_APP_URL}/atualizar-senha`,
  })

  if (error) return fail(error.message)

  revalidatePath("/configuracoes/equipe")
  return ok(null, "Convite enviado")
}

export async function toggleUserActiveAction(
  userId: string,
  active: boolean,
): Promise<ActionResult<null>> {
  await requireRole(["owner"])
  const supabase = await createClient()
  const { error } = await supabase
    .from("profiles")
    .update({ active })
    .eq("id", userId)
  if (error) return fail(error.message)
  revalidatePath("/configuracoes/equipe")
  return ok(null)
}

export async function updateUserRoleAction(
  userId: string,
  role: "owner" | "staff" | "viewer",
): Promise<ActionResult<null>> {
  await requireRole(["owner"])
  const supabase = await createClient()
  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId)
  if (error) return fail(error.message)
  revalidatePath("/configuracoes/equipe")
  return ok(null)
}
