import { createClient } from "@/lib/supabase/server"
import { requireRole } from "@/lib/auth"

import { WhatsappSettingsForm } from "./whatsapp-settings-form"

export default async function ConfiguracoesWhatsappPage() {
  await requireRole(["owner"])
  const supabase = await createClient()

  const { data: settings } = await supabase
    .from("app_settings")
    .select("*")
    .eq("id", 1)
    .single()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Configurações de WhatsApp</h1>
        <p className="text-muted-foreground text-sm">
          Provider configurado via variável de ambiente{" "}
          <code className="bg-muted rounded px-1 py-0.5 text-xs">
            WHATSAPP_PROVIDER
          </code>
          . Templates abaixo são usados nas notificações automáticas.
        </p>
      </div>

      {settings && <WhatsappSettingsForm settings={settings} />}
    </div>
  )
}
