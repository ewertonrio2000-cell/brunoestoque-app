import type {
  SendWhatsAppParams,
  SendWhatsAppResult,
  WhatsAppProvider,
} from "./provider"

/**
 * Mock provider para desenvolvimento. Apenas loga no console.
 * Útil também para escrever testes determinísticos.
 */
export class MockWhatsAppProvider implements WhatsAppProvider {
  readonly name = "mock"

  async send(params: SendWhatsAppParams): Promise<SendWhatsAppResult> {
    console.log("[WhatsApp Mock] →", params.to)
    console.log(params.message)
    console.log("---")

    return {
      success: true,
      messageId: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      providerName: this.name,
      rawResponse: { mocked: true, sentAt: new Date().toISOString() },
    }
  }
}
