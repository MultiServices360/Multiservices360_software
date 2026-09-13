import { Injectable } from '@nestjs/common';

import { EmailVerifiedNotifier } from '../../domain/services/email-verified-notifier';
import { AuthEventsGateway } from '../http/auth-events.gateway';

@Injectable()
export class SocketEmailVerifiedNotifier extends EmailVerifiedNotifier {
  constructor(private readonly gateway: AuthEventsGateway) {
    super();
  }

  notify(userId: string): Promise<void> {
    this.gateway.emitEmailVerified(userId);
    return Promise.resolve();
  }
}
