import "server-only"

import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import type { Tables, UserRole } from "@/lib/database.types"

export interface CurrentUser {
  id: string
  email: string
  profile: Tables<"profiles">
}

/**
 * Garante que existe um usuário autenticado e retorna seus dados de perfil.
 * Redireciona para /login caso contrário.
 */
export async function requireUser(redirectTo?: string): Promise<CurrentUser> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    const target = redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ""
    redirect(`/login${target}`)
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (error || !profile) {
    await supabase.auth.signOut()
    redirect("/login?error=perfil-nao-encontrado")
  }

  if (!profile.active) {
    await supabase.auth.signOut()
    redirect("/login?error=conta-desativada")
  }

  return {
    id: user.id,
    email: user.email ?? profile.email,
    profile,
  }
}

/**
 * Garante que o usuário tem um dos papéis informados.
 */
export async function requireRole(
  roles: UserRole[],
): Promise<CurrentUser> {
  const user = await requireUser()
  if (!roles.includes(user.profile.role)) {
    redirect("/dashboard?error=sem-permissao")
  }
  return user
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile || !profile.active) return null

  return {
    id: user.id,
    email: user.email ?? profile.email,
    profile,
  }
}

export function canEditSettings(role: UserRole): boolean {
  return role === "owner"
}

export function canManageTeam(role: UserRole): boolean {
  return role === "owner"
}

export function canDelete(role: UserRole): boolean {
  return role === "owner"
}

export function canSell(role: UserRole): boolean {
  return role === "owner" || role === "staff"
}

export function canAdjustStock(role: UserRole): boolean {
  return role === "owner" || role === "staff"
}
