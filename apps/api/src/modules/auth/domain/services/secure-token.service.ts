/**
 * Port for generating opaque tokens and hashing them for storage.
 */
export abstract class SecureTokenService {
  /** Returns a URL-safe raw token (send via email / cookie). */
  abstract generateRawToken(): string;
  /** One-way hash for DB storage. */
  abstract hashToken(rawToken: string): string;
}
