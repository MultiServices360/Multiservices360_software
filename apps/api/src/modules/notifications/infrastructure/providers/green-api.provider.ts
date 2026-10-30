import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '../../../../core/config';
import {
  SendMessageResult,
  WhatsAppProvider,
} from '../../domain/ports/whatsapp.provider';

@Injectable()
export class GreenApiWhatsAppProvider implements WhatsAppProvider {
  private readonly logger = new Logger(GreenApiWhatsAppProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async sendMessage(
    recipientPhone: string,
    message: string,
  ): Promise<SendMessageResult> {
    const apiUrl = this.configService.greenApiUrl;
    const idInstance = this.configService.greenApiIdInstance;
    const token = this.configService.greenApiTokenInstance;

    const chatId = this.formatChatId(recipientPhone);

    if (!token) {
      this.logger.warn(
        `[DRY RUN / MOCK] GREEN_API_TOKEN_INSTANCE not set. Simulating WhatsApp send to ${chatId}. Message: "${message.slice(0, 50)}..."`,
      );
      return {
        providerMsgId: `simulated-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
    }

    const endpoint = `${apiUrl}/waInstance${idInstance}/sendMessage/${token}`;

    try {
      this.logger.log(
        `Dispatching WhatsApp message to ${chatId} via Green-API...`,
      );

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatId,
          message,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(
          `Green-API HTTP ${response.status} Error sending to ${chatId}: ${errorText}`,
        );
        throw new Error(
          `Green-API rejected message (${response.status}): ${errorText}`,
        );
      }

      const data = (await response.json()) as { idMessage?: string };

      if (!data.idMessage) {
        this.logger.warn(
          `Green-API response missing idMessage: ${JSON.stringify(data)}`,
        );
      }

      const providerMsgId = data.idMessage ?? `green-${Date.now()}`;
      this.logger.log(
        `WhatsApp delivered to Green-API queue. idMessage: ${providerMsgId}`,
      );

      return { providerMsgId };
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      this.logger.error(`Failed to send WhatsApp via Green-API: ${errorMsg}`);
      throw err;
    }
  }

  private formatChatId(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    return `${digits}@c.us`;
  }
}
