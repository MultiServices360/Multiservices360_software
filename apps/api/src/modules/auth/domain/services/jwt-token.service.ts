export type AccessTokenPayload = {
  sub: string;
  role: string;
  username: string;
  isEmailVerified: boolean;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

/**
 * Port for signing and verifying JWT access tokens.
 */
export abstract class JwtTokenService {
  abstract signAccessToken(payload: AccessTokenPayload): Promise<string>;
  abstract verifyAccessToken(token: string): Promise<AccessTokenPayload>;
}
