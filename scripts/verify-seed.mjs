// Verifica rapidamente que o seed populou as tabelas principais.
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !key) {
  console.error("Faltam env vars NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const checks = [
  ["partners", "name"],
  ["products", "sku"],
  ["inventory", "product_id"],
  ["stock_movements", "type"],
  ["app_settings", "id"],
]

for (const [table, col] of checks) {
  const { data, count, error } = await supabase
    .from(table)
    .select(col, { count: "exact", head: false })
    .limit(3)
  if (error) {
    console.log(`❌ ${table}: ${error.message}`)
    continue
  }
  console.log(`✅ ${table}: ${count} linha(s). Amostra:`, data?.slice(0, 3))
}
