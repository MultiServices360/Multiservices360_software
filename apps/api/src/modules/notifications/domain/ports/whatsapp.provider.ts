export interface SendMessageResult {
  providerMsgId: string;
}

export abstract class WhatsAppProvider {
  /**
   * Sends a plain text message to an international phone number (E.164 format, e.g. +591XXXXXXXX).
   */
  abstract sendMessage(
    recipientPhone: string,
    message: string,
  ): Promise<SendMessageResult>;
}
