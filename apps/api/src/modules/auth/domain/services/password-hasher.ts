/**
 * Port for hashing and verifying passwords.
 */
export abstract class PasswordHasher {
  abstract hash(plain: string): Promise<string>;
  abstract verify(plain: string, hashed: string): Promise<boolean>;
}
