import { Inject, Injectable } from '@nestjs/common';
import { Resend } from 'resend';

import { ConfigService } from '../../config/config.service';
import { Mailer, type MailMessage } from '../domain/mailer';

@Injectable()
export class ResendMailer extends Mailer {
  private readonly client: Resend | null;
  private readonly from: string;

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {
    super();
    const apiKey = this.configService.mailerApiKey;
    this.client = apiKey ? new Resend(apiKey) : null;
    this.from = `${this.configService.mailerFromName} <${this.configService.mailerFromEmail}>`;
  }

  async send(message: MailMessage): Promise<void> {
    if (!this.client) {
      throw new Error('MAILER_API_KEY is required when using Resend');
    }

    const result = await this.client.emails.send({
      from: this.from,
      to: message.to,
      subject: message.subject,
      html: message.html,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }
  }
}
