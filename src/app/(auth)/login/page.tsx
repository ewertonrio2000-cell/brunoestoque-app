import Link from "next/link"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { LoginForm } from "./login-form"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>
}) {
  const params = await searchParams

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entrar</CardTitle>
        <CardDescription>
          Acesse o sistema com seu e-mail e senha.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {params.error === "conta-desativada" && (
          <p className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
            Sua conta foi desativada. Entre em contato com o proprietário.
          </p>
        )}
        {params.error === "perfil-nao-encontrado" && (
          <p className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
            Perfil não encontrado. Entre em contato com o suporte.
          </p>
        )}
        <LoginForm redirectTo={params.redirectTo} />
        <p className="text-muted-foreground text-center text-sm">
          <Link
            href="/recuperar-senha"
            className="hover:text-foreground underline-offset-4 hover:underline"
          >
            Esqueci minha senha
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
