import "server-only"

import { createClient } from "@supabase/supabase-js"

import type { Database } from "@/lib/database.types"
import { env } from "@/lib/env"

/**
 * Cliente Supabase com service_role.
 * NUNCA exponha no client. Use apenas em Server Actions / Route Handlers / scripts.
 * Bypassa RLS — use com cautela para operações administrativas (convidar usuário, etc.).
 */
export function createAdminClient() {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY não configurada.")
  }

  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
