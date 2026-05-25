"use client"

import { useState, useTransition } from "react"
import { Loader2, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { revertSaleAction } from "@/app/actions/sales"

export function RevertSaleDialog({ saleId }: { saleId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [asCancellation, setAsCancellation] = useState(false)
  const [isPending, startTransition] = useTransition()

  function submit() {
    if (reason.trim().length < 3) {
      toast.error("Motivo precisa ter ao menos 3 caracteres")
      return
    }
    startTransition(async () => {
      const res = await revertSaleAction({
        sale_id: saleId,
        reason,
        as_cancellation: asCancellation,
      })
      if (res.success) {
        toast.success(res.message ?? "Venda revertida")
        setOpen(false)
        setReason("")
      } else {
        toast.error(res.error)
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="destructive">
            <RotateCcw className="size-4" />
            Devolver / Cancelar
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reverter venda</DialogTitle>
          <DialogDescription>
            O estoque será reabastecido. Se for venda de parceiro, o repasse
            será cancelado e ele será notificado pelo WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">Motivo *</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Ex.: cliente desistiu, produto com defeito, erro de digitação…"
              required
              minLength={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="cancel"
              checked={asCancellation}
              onCheckedChange={(v) => setAsCancellation(v === true)}
            />
            <Label
              htmlFor="cancel"
              className="text-sm font-normal cursor-pointer"
            >
              Marcar como <strong>cancelada</strong> (em vez de devolvida)
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={submit}
            disabled={isPending || reason.trim().length < 3}
          >
            {isPending && <Loader2 className="size-4 animate-spin" />}
            Confirmar reversão
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
