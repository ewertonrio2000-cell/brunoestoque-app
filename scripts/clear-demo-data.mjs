// Remove TODOS os dados de exemplo do banco.
// Preserva: profiles (usuários), app_settings (singleton).
// Apaga: parceiros, produtos, estoque, vendas, movements, repasses, notificações, audit.
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

// Ordem importa: FKs com restrict precisam apagar dependentes primeiro.
const tables = [
  "whatsapp_notifications",
  "partner_payouts",
  "sale_items",
  "sales",
  "stock_movements",
  "inventory",
  "products",
  "partners",
  "audit_logs",
]

for (const t of tables) {
  // .delete() exige um filter; usamos "id != all-zero-uuid" para apagar tudo.
  const { error, count } = await supabase
    .from(t)
    .delete({ count: "exact" })
    .neq("id", "00000000-0000-0000-0000-000000000000")
  if (error) {
    console.error(`❌ ${t}: ${error.message}`)
    process.exit(1)
  }
  console.log(`✅ ${t}: ${count ?? 0} linha(s) removida(s)`)
}

console.log("")
console.log("Banco limpo. Faça login com admin@estoque.local e comece a cadastrar produtos reais.")
