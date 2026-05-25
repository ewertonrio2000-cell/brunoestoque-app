"use client"

import { useActionState, useEffect, useState, useTransition } from "react"
import { Loader2, Plus } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  inviteStaffAction,
  toggleUserActiveAction,
  updateUserRoleAction,
} from "@/app/actions/auth"
import { formatDateTime, USER_ROLE_LABELS } from "@/lib/format"
import type { UserRole } from "@/lib/database.types"

interface Member {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  active: boolean
  created_at: string
}

interface Props {
  members: Member[]
  currentUserId: string
}

export function TeamManager({ members, currentUserId }: Props) {
  const [inviteOpen, setInviteOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [inviteState, inviteAction, inviting] = useActionState(
    inviteStaffAction,
    null,
  )

  useEffect(() => {
    if (!inviteState) return
    if (inviteState.success) {
      toast.success(inviteState.message ?? "Convite enviado")
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInviteOpen(false)
    } else {
      toast.error(inviteState.error)
    }
  }, [inviteState])

  function toggleActive(id: string, active: boolean) {
    startTransition(async () => {
      const res = await toggleUserActiveAction(id, active)
      if (res.success) toast.success(active ? "Reativado" : "Desativado")
      else toast.error(res.error)
    })
  }

  function changeRole(id: string, role: UserRole) {
    startTransition(async () => {
      const res = await updateUserRoleAction(id, role)
      if (res.success) toast.success("Papel atualizado")
      else toast.error(res.error)
    })
  }

  return (
    <>
      <div className="flex justify-end">
        <Button onClick={() => setInviteOpen(true)}>
          <Plus className="size-4" />
          Convidar funcionário
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Papel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum membro.
                </TableCell>
              </TableRow>
            )}
            {members.map((m) => {
              const isMe = m.id === currentUserId
              return (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">
                    {m.full_name ?? "—"}
                    {isMe && (
                      <Badge variant="outline" className="ml-2">
                        Você
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{m.email}</TableCell>
                  <TableCell>
                    {isMe ? (
                      <Badge variant="secondary">
                        {USER_ROLE_LABELS[m.role]}
                      </Badge>
                    ) : (
                      <Select
                        value={m.role}
                        onValueChange={(v) =>
                          changeRole(m.id, v as UserRole)
                        }
                        disabled={isPending}
                      >
                        <SelectTrigger className="h-8 w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="owner">Proprietário</SelectItem>
                          <SelectItem value="staff">Funcionário</SelectItem>
                          <SelectItem value="viewer">Visualizador</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={m.active ? "secondary" : "outline"}>
                      {m.active ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDateTime(m.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    {!isMe && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActive(m.id, !m.active)}
                        disabled={isPending}
                      >
                        {m.active ? "Desativar" : "Reativar"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convidar funcionário</DialogTitle>
            <DialogDescription>
              Um e-mail será enviado com o link para definir senha.
            </DialogDescription>
          </DialogHeader>
          <form action={inviteAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nome completo</Label>
              <Input id="full_name" name="full_name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Papel</Label>
              <Select name="role" defaultValue="staff">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="staff">Funcionário</SelectItem>
                  <SelectItem value="viewer">Visualizador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setInviteOpen(false)}
                disabled={inviting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={inviting}>
                {inviting && <Loader2 className="size-4 animate-spin" />}
                Enviar convite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
