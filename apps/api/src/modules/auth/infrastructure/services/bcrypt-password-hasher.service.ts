import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';

import { PasswordHasher } from '../../domain/services/password-hasher.js';

const ROUNDS = 12;

@Injectable()
export class BcryptPasswordHasher extends PasswordHasher {
  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, ROUNDS);
  }

  verify(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}
