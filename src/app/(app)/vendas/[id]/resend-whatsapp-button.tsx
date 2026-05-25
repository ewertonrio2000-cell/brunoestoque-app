"use client"

import { useTransition } from "react"
import { Loader2, Send } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { resendNotificationAction } from "@/app/actions/whatsapp"

export function ResendWhatsappButton({
  notificationId,
}: {
  notificationId: string
}) {
  const [isPending, startTransition] = useTransition()

  function resend() {
    startTransition(async () => {
      const res = await resendNotificationAction(notificationId)
      if (res.success) toast.success("Mensagem enviada")
      else toast.error(res.error)
    })
  }

  return (
    <Button size="sm" variant="outline" onClick={resend} disabled={isPending}>
      {isPending ? (
        <Loader2 className="size-3 animate-spin" />
      ) : (
        <Send className="size-3" />
      )}
      Reenviar
    </Button>
  )
}
