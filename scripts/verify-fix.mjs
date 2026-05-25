import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

// Tenta criar um produto + verificar se a linha de inventory aparece.
const sku = `TEST-${Date.now()}`
const { data: p, error } = await supabase
  .from("products")
  .insert({
    sku,
    name: "Produto teste (apague-me)",
    source: "own",
    cost: 1,
    my_profit: 1,
    partner_profit: 0,
    active: true,
  })
  .select("id")
  .single()

if (error) {
  console.error("❌ Falha ao inserir produto:", error.message)
  process.exit(1)
}

const { data: inv } = await supabase
  .from("inventory")
  .select("quantity")
  .eq("product_id", p.id)
  .single()

console.log("✅ Produto criado:", p.id)
console.log("✅ Inventory criado:", inv ? `quantity = ${inv.quantity}` : "NÃO ENCONTRADO ❌")

// Limpa o produto de teste
await supabase.from("products").delete().eq("id", p.id)
console.log("🧹 Produto de teste removido.")
