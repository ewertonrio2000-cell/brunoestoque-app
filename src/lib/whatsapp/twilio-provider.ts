import "server-only"

import twilio from "twilio"

import { env } from "@/lib/env"
import type {
  SendWhatsAppParams,
  SendWhatsAppResult,
  WhatsAppProvider,
} from "./provider"

/**
 * Provider Twilio.
 * Em sandbox, o destinatário precisa enviar o código de opt-in via WhatsApp
 * para o número do sandbox antes de receber mensagens.
 */
export class TwilioWhatsAppProvider implements WhatsAppProvider {
  readonly name = "twilio"

  private client: ReturnType<typeof twilio> | null = null
  private fromNumber: string

  constructor() {
    if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN) {
      throw new Error(
        "Twilio não configurado. Defina TWILIO_ACCOUNT_SID e TWILIO_AUTH_TOKEN.",
      )
    }
    if (!env.TWILIO_WHATSAPP_FROM) {
      throw new Error("TWILIO_WHATSAPP_FROM não configurado.")
    }
    this.client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
    this.fromNumber = env.TWILIO_WHATSAPP_FROM
  }

  async send(params: SendWhatsAppParams): Promise<SendWhatsAppResult> {
    if (!this.client) {
      return {
        success: false,
        error: "Twilio client não inicializado",
        providerName: this.name,
      }
    }

    // Twilio espera "whatsapp:+5521..." em ambos os campos.
    const to = params.to.startsWith("whatsapp:")
      ? params.to
      : `whatsapp:${params.to}`

    try {
      const message = await this.client.messages.create({
        from: this.fromNumber,
        to,
        body: params.message,
      })

      return {
        success: true,
        messageId: message.sid,
        providerName: this.name,
        rawResponse: {
          sid: message.sid,
          status: message.status,
          dateCreated: message.dateCreated?.toISOString(),
        },
      }
    } catch (err) {
      const error = err as { message?: string; code?: string | number }
      return {
        success: false,
        error: error.message ?? "Erro desconhecido ao enviar via Twilio",
        providerName: this.name,
        rawResponse: { code: error.code, message: error.message },
      }
    }
  }
}
