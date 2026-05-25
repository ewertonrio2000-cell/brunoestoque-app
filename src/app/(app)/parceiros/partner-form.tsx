"use client"

import { useActionState, useEffect } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  createPartnerAction,
  updatePartnerAction,
} from "@/app/actions/partners"
import type { Tables } from "@/lib/database.types"

interface Props {
  partner?: Tables<"partners"> | null
  onSuccess?: () => void
}

export function PartnerForm({ partner, onSuccess }: Props) {
  const action = partner ? updatePartnerAction : createPartnerAction
  const [state, formAction, isPending] = useActionState(action, null)

  useEffect(() => {
    if (!state) return
    if (state.success) {
      toast.success(state.message ?? "Salvo")
      onSuccess?.()
    } else {
      toast.error(state.error)
    }
  }, [state, onSuccess])

  return (
    <form action={formAction} className="space-y-4">
      {partner && <input type="hidden" name="id" value={partner.id} />}

      <Field
        label="Nome do parceiro *"
        name="name"
        defaultValue={partner?.name ?? ""}
        required
        error={state && !state.success ? state.fieldErrors?.name?.[0] : undefined}
      />

      <Field
        label="Nome de contato"
        name="contact_name"
        defaultValue={partner?.contact_name ?? ""}
        error={
          state && !state.success
            ? state.fieldErrors?.contact_name?.[0]
            : undefined
        }
      />

      <Field
        label="WhatsApp (E.164 ou DDD+número) *"
        name="whatsapp_phone"
        defaultValue={partner?.whatsapp_phone ?? ""}
        placeholder="(21) 99999-9999"
        required
        error={
          state && !state.success
            ? state.fieldErrors?.whatsapp_phone?.[0]
            : undefined
        }
      />

      <Field
        label="E-mail"
        name="email"
        type="email"
        defaultValue={partner?.email ?? ""}
        error={state && !state.success ? state.fieldErrors?.email?.[0] : undefined}
      />

      <div className="space-y-2">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={partner?.notes ?? ""}
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="active"
          name="active"
          defaultChecked={partner?.active ?? true}
        />
        <Label htmlFor="active">Ativo</Label>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="size-4 animate-spin" />}
        {partner ? "Salvar alterações" : "Criar parceiro"}
      </Button>
    </form>
  )
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  placeholder,
  required,
  error,
}: {
  label: string
  name: string
  type?: string
  defaultValue?: string
  placeholder?: string
  required?: boolean
  error?: string
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
      />
      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  )
}
