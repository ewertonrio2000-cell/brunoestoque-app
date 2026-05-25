"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Edit, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { deletePartnerAction } from "@/app/actions/partners"
import { formatPhoneBR } from "@/lib/format"
import type { Tables, UserRole } from "@/lib/database.types"

import { PartnerForm } from "./partner-form"

interface Props {
  partners: Tables<"partners">[]
  role: UserRole
}

export function PartnersList({ partners, role }: Props) {
  const [editing, setEditing] = useState<Tables<"partners"> | null>(null)
  const [isCreating, setCreating] = useState(false)
  const [isPending, startTransition] = useTransition()

  const canDelete = role === "owner"
  const canEdit = role !== "viewer"

  function handleDelete(id: string) {
    if (!confirm("Excluir este parceiro? Esta ação não pode ser desfeita.")) return
    startTransition(async () => {
      const res = await deletePartnerAction(id)
      if (res.success) toast.success(res.message ?? "Parceiro excluído")
      else toast.error(res.error)
    })
  }

  return (
    <>
      <div className="flex justify-end">
        {canEdit && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" />
            Novo parceiro
          </Button>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>WhatsApp</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {partners.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum parceiro cadastrado.
                </TableCell>
              </TableRow>
            )}
            {partners.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Link
                    href={`/estoque/parceiros/${p.id}`}
                    className="font-medium hover:underline"
                  >
                    {p.name}
                  </Link>
                </TableCell>
                <TableCell>{p.contact_name ?? "—"}</TableCell>
                <TableCell className="font-mono text-xs">
                  {formatPhoneBR(p.whatsapp_phone)}
                </TableCell>
                <TableCell>
                  {p.active ? (
                    <Badge variant="secondary">Ativo</Badge>
                  ) : (
                    <Badge variant="outline">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell className="space-x-1 text-right">
                  {canEdit && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => setEditing(p)}
                      aria-label="Editar"
                    >
                      <Edit className="size-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => handleDelete(p.id)}
                      disabled={isPending}
                      aria-label="Excluir"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Sheet open={isCreating} onOpenChange={setCreating}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Novo parceiro</SheetTitle>
            <SheetDescription>
              Cadastre uma loja parceira para começar a revender seus produtos.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <PartnerForm onSuccess={() => setCreating(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Editar parceiro</SheetTitle>
          </SheetHeader>
          <div className="px-4">
            <PartnerForm
              partner={editing}
              onSuccess={() => setEditing(null)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
