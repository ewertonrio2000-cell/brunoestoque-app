import "server-only"

import { env } from "@/lib/env"
import { MockWhatsAppProvider } from "./mock-provider"
import { TwilioWhatsAppProvider } from "./twilio-provider"
import type { WhatsAppProvider } from "./provider"

let _provider: WhatsAppProvider | null = null

/**
 * Factory que retorna o provider configurado via env.
 * Cacheia a instância para reutilizar conexão Twilio.
 */
export function getWhatsAppProvider(): WhatsAppProvider {
  if (_provider) return _provider

  switch (env.WHATSAPP_PROVIDER) {
    case "twilio": {
      try {
        _provider = new TwilioWhatsAppProvider()
      } catch (err) {
        console.error(
          "[WhatsApp] Falha ao iniciar Twilio, caindo para mock:",
          err,
        )
        _provider = new MockWhatsAppProvider()
      }
      break
    }
    case "mock":
    default:
      _provider = new MockWhatsAppProvider()
      break
  }

  return _provider
}

export type { WhatsAppProvider, SendWhatsAppParams, SendWhatsAppResult } from "./provider"
export { renderWhatsappTemplate, SUPPORTED_TEMPLATE_VARS } from "./template"
