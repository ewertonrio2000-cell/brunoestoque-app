import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
)

const { data, error } = await supabase
  .from("profiles")
  .select("id, email, full_name, role, active")

if (error) {
  console.error("❌", error.message)
  process.exit(1)
}

console.table(data)
