/**
 * Interface comum para providers WhatsApp.
 * Trocar entre Twilio, Meta Cloud API, mock, etc. fica isolado aqui.
 */

export interface SendWhatsAppParams {
  to: string // E.164: +5521999999999
  message: string
}

export interface SendWhatsAppResult {
  success: boolean
  messageId?: string
  rawResponse?: unknown
  error?: string
  providerName: string
}

export interface WhatsAppProvider {
  readonly name: string
  send(params: SendWhatsAppParams): Promise<SendWhatsAppResult>
}
