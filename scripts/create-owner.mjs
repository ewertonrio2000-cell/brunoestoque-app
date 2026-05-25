// Cria o primeiro usuário (owner). O trigger handle_new_user
// detecta que é o primeiro perfil e marca como 'owner'.
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = process.env.OWNER_EMAIL ?? "admin@estoque.local"
const password = process.env.OWNER_PASSWORD ?? "ChangeMe123!"
const fullName = process.env.OWNER_NAME ?? "Administrador"

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: fullName, role: "owner" },
})

if (error) {
  console.error("❌ Falha ao criar owner:", error.message)
  process.exit(1)
}

console.log("✅ Owner criado:")
console.log("   id      :", data.user.id)
console.log("   email   :", data.user.email)
console.log("   nome    :", fullName)
console.log("   senha   :", password)
console.log("")
console.log("→ Abra http://localhost:3000/login")
