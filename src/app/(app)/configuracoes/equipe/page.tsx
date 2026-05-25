import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"

import { TeamManager } from "./team-manager"

export const dynamic = "force-dynamic"

export default async function ConfiguracoesEquipePage() {
  const user = await requireRole(["owner"])
  const supabase = await createClient()

  const { data: members } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, active, created_at")
    .order("created_at")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Equipe</h1>
        <p className="text-muted-foreground text-sm">
          Convide funcionários para acessar o sistema. Apenas o proprietário
          pode gerenciar a equipe.
        </p>
      </div>

      <TeamManager members={members ?? []} currentUserId={user.id} />
    </div>
  )
}
