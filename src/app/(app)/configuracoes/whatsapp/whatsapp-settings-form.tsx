"use client"

import { useActionState, useEffect, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateAppSettingsAction } from "@/app/actions/settings"
import { renderWhatsappTemplate, SUPPORTED_TEMPLATE_VARS } from "@/lib/whatsapp/template"
import type { Tables } from "@/lib/database.types"

interface Props {
  settings: Tables<"app_settings">
}

const PREVIEW_VARS = {
  partner_name: "Loja do Elias",
  sale_number: 42,
  data_hora: new Date(),
  items: [
    { name: "Mouse Sem Fio Pro", quantity: 1, unit_price: 80 },
    { name: "Mouse Pad Grande", quantity: 2, unit_price: 25 },
  ],
  amount_due: 130,
  payment_method: "pix" as const,
  customer_name: "João",
  reason: "Cliente desistiu",
}

export function WhatsappSettingsForm({ settings }: Props) {
  const [state, formAction, isPending] = useActionState(
    updateAppSettingsAction,
    null,
  )
  const [tplSale, setTplSale] = useState(settings.whatsapp_template_sale)
  const [tplReturn, setTplReturn] = useState(settings.whatsapp_template_return)

  useEffect(() => {
    if (!state) return
    if (state.success) toast.success(state.message ?? "Salvo")
    else toast.error(state.error)
  }, [state])

  const previewSale = useMemo(
    () => renderWhatsappTemplate(tplSale, PREVIEW_VARS),
    [tplSale],
  )
  const previewReturn = useMemo(
    () => renderWhatsappTemplate(tplReturn, PREVIEW_VARS),
    [tplReturn],
  )

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Identidade do negócio</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nome do negócio"
            name="business_name"
            defaultValue={settings.business_name}
            required
          />
          <Field
            label="Telefone"
            name="business_phone"
            defaultValue={settings.business_phone ?? ""}
          />
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="business_address">Endereço</Label>
            <Textarea
              id="business_address"
              name="business_address"
              rows={2}
              defaultValue={settings.business_address ?? ""}
            />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="receipt_footer">Rodapé do recibo</Label>
            <Textarea
              id="receipt_footer"
              name="receipt_footer"
              rows={2}
              defaultValue={settings.receipt_footer ?? ""}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Variáveis disponíveis</CardTitle>
          <CardDescription>
            Use entre chaves nos templates abaixo (ex.:{" "}
            <code className="bg-muted px-1">{"{partner_name}"}</code>).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-1.5">
          {SUPPORTED_TEMPLATE_VARS.map((v) => (
            <code
              key={v.key}
              className="bg-muted rounded px-1.5 py-0.5 text-xs"
              title={v.description}
            >
              {`{${v.key}}`}
            </code>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Template — Nova venda</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              name="whatsapp_template_sale"
              rows={10}
              value={tplSale}
              onChange={(e) => setTplSale(e.target.value)}
              className="font-mono text-sm"
              required
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>Variáveis preenchidas com exemplo.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted/40 max-h-72 overflow-auto rounded-md border p-3 text-xs whitespace-pre-wrap">
              {previewSale}
            </pre>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Template — Devolução</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              name="whatsapp_template_return"
              rows={8}
              value={tplReturn}
              onChange={(e) => setTplReturn(e.target.value)}
              className="font-mono text-sm"
              required
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Preview devolução</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted/40 max-h-60 overflow-auto rounded-md border p-3 text-xs whitespace-pre-wrap">
              {previewReturn}
            </pre>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="size-4 animate-spin" />}
          Salvar configurações
        </Button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  defaultValue,
  required,
}: {
  label: string
  name: string
  defaultValue?: string
  required?: boolean
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        defaultValue={defaultValue}
        required={required}
      />
    </div>
  )
}
