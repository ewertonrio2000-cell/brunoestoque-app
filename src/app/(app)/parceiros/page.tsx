import { createClient } from "@/lib/supabase/server"
import { requireUser } from "@/lib/auth"
import { PartnersList } from "./partners-list"

export default async function ParceirosPage() {
  const user = await requireUser()
  const supabase = await createClient()

  const { data: partners } = await supabase
    .from("partners")
    .select("*")
    .order("name")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Parceiros</h1>
        <p className="text-muted-foreground text-sm">
          Lojas cujos produtos você revende. Cada parceiro recebe notificação
          por WhatsApp em cada venda.
        </p>
      </div>

      <PartnersList partners={partners ?? []} role={user.profile.role} />
    </div>
  )
}
