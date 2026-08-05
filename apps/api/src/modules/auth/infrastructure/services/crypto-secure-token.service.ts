import { createHash, randomBytes } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import { SecureTokenService } from '../../domain/services/secure-token.service.js';

@Injectable()
export class CryptoSecureTokenService extends SecureTokenService {
  generateRawToken(): string {
    return randomBytes(32).toString('base64url');
  }

  hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }
}
