"use client"

import { useActionState, useEffect } from "react"
import Link from "next/link"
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
import { requestPasswordResetAction } from "@/app/actions/auth"

export default function RecuperarSenhaPage() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordResetAction,
    null,
  )

  useEffect(() => {
    if (!state) return
    if (state.success) toast.success(state.message ?? "Solicitação enviada")
    else toast.error(state.error)
  }, [state])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recuperar senha</CardTitle>
        <CardDescription>
          Informe seu e-mail e enviaremos um link para criar uma nova senha.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="voce@exemplo.com"
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="size-4 animate-spin" />}
            Enviar link
          </Button>
          <p className="text-muted-foreground text-center text-sm">
            <Link
              href="/login"
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              Voltar para o login
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
