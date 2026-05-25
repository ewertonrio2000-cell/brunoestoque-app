"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { Check, Download, Search } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { markPayoutPaidAction } from "@/app/actions/payouts"
import { formatBRL, formatDateTime } from "@/lib/format"

interface Payout {
  id: string
  amount_due: number
  status: "pendente" | "pago" | "cancelado"
  paid_at: string | null
  created_at: string
  partner: { id: string; name: string } | { id: string; name: string }[] | null
  sale:
    | {
        id: string
        sale_number: number
        created_at: string
        total: number
        status: string
      }
    | {
        id: string
        sale_number: number
        created_at: string
        total: number
        status: string
      }[]
    | null
}

interface Row {
  id: string
  amount_due: number
  status: "pendente" | "pago" | "cancelado"
  paid_at: string | null
  created_at: string
  partnerName: string
  saleNumber: number | null
  saleId: string | null
  saleStatus: string | null
}

export function PayoutsList({ payouts }: { payouts: Payout[] }) {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<"all" | "pendente" | "pago" | "cancelado">(
    "pendente",
  )
  const [isPending, startTransition] = useTransition()

  const rows: Row[] = useMemo(
    () =>
      payouts.map((p) => {
        const partner = Array.isArray(p.partner) ? p.partner[0] : p.partner
        const sale = Array.isArray(p.sale) ? p.sale[0] : p.sale
        return {
          id: p.id,
          amount_due: Number(p.amount_due),
          status: p.status,
          paid_at: p.paid_at,
          created_at: p.created_at,
          partnerName: partner?.name ?? "—",
          saleNumber: sale?.sale_number ?? null,
          saleId: sale?.id ?? null,
          saleStatus: sale?.status ?? null,
        }
      }),
    [payouts],
  )

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false
      if (!q) return true
      return (
        r.partnerName.toLowerCase().includes(q) ||
        String(r.saleNumber ?? "").includes(q)
      )
    })
  }, [rows, search, status])

  const totalPending = filtered
    .filter((r) => r.status === "pendente")
    .reduce((s, r) => s + r.amount_due, 0)

  function markPaid(id: string) {
    if (!confirm("Confirmar repasse como pago?")) return
    startTransition(async () => {
      const res = await markPayoutPaidAction({ payout_id: id })
      if (res.success) toast.success(res.message ?? "Repasse pago")
      else toast.error(res.error)
    })
  }

  function exportCsv() {
    const header = [
      "Data",
      "Parceiro",
      "Venda",
      "Valor",
      "Status",
      "Pago em",
    ]
    const lines = filtered.map((r) =>
      [
        formatDateTime(r.created_at).replaceAll(",", ""),
        `"${r.partnerName.replaceAll('"', '""')}"`,
        r.saleNumber ?? "",
        r.amount_due.toFixed(2).replace(".", ","),
        r.status,
        r.paid_at ? formatDateTime(r.paid_at).replaceAll(",", "") : "",
      ].join(";"),
    )
    const csv = [header.join(";"), ...lines].join("\n")
    const blob = new Blob([`﻿${csv}`], {
      type: "text/csv;charset=utf-8;",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `repasses-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Pendente filtrado</p>
            <p className="text-2xl font-semibold">{formatBRL(totalPending)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Total filtrado</p>
            <p className="text-2xl font-semibold">
              {formatBRL(
                filtered.reduce((s, r) => s + r.amount_due, 0),
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-sm">Itens</p>
            <p className="text-2xl font-semibold">{filtered.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="text-muted-foreground absolute top-2 left-2 size-4" />
            <Input
              className="pl-8"
              placeholder="Parceiro ou número da venda…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="pendente">Pendentes</SelectItem>
              <SelectItem value="pago">Pagos</SelectItem>
              <SelectItem value="cancelado">Cancelados</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
          <Download className="size-4" />
          Exportar CSV
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Parceiro</TableHead>
              <TableHead>Venda</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-muted-foreground py-12 text-center text-sm"
                >
                  Nenhum repasse encontrado.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{formatDateTime(r.created_at)}</TableCell>
                <TableCell className="font-medium">{r.partnerName}</TableCell>
                <TableCell>
                  {r.saleId ? (
                    <Link
                      href={`/vendas/${r.saleId}`}
                      className="hover:underline"
                    >
                      #{r.saleNumber}
                    </Link>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {formatBRL(r.amount_due)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      r.status === "pago"
                        ? "secondary"
                        : r.status === "cancelado"
                          ? "outline"
                          : "destructive"
                    }
                  >
                    {r.status === "pago"
                      ? "Pago"
                      : r.status === "cancelado"
                        ? "Cancelado"
                        : "Pendente"}
                  </Badge>
                  {r.paid_at && (
                    <span className="text-muted-foreground ml-1 text-xs">
                      {formatDateTime(r.paid_at)}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {r.status === "pendente" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => markPaid(r.id)}
                      disabled={isPending}
                    >
                      <Check className="size-3" />
                      Marcar pago
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
