import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"

import type { Database } from "@/lib/database.types"
import { env } from "@/lib/env"

/**
 * Cliente Supabase para uso em React Server Components, Server Actions e Route Handlers.
 * Lê e escreve cookies via next/headers para manter a sessão sincronizada.
 */
export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // chamado de um Server Component: Next.js só permite set em Route Handlers/Actions.
            // É seguro ignorar — o middleware refreshará a sessão na próxima requisição.
          }
        },
      },
    },
  )
}
