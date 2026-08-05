import { Injectable } from '@nestjs/common';

import { EmailVerifiedNotifier } from '../../domain/services/email-verified-notifier.js';
import { AuthEventsGateway } from '../http/auth-events.gateway.js';

@Injectable()
export class SocketEmailVerifiedNotifier extends EmailVerifiedNotifier {
  constructor(private readonly gateway: AuthEventsGateway) {
    super();
  }

  async notify(userId: string): Promise<void> {
    this.gateway.emitEmailVerified(userId);
  }
}
