import { Inject, Injectable } from '@nestjs/common';
import type { EnvConfig } from './config.schema';
import { DatabaseProvider, MailerProvider } from '../types/index';
import { ENV_CONFIG } from './config.constant';

interface CorsSettings {
  origin: boolean | string[];
  credentials: boolean;
}
@Injectable()
export class ConfigService {
  constructor(
    @Inject(ENV_CONFIG)
    private readonly config: EnvConfig,
  ) {}

  // * Getters

  // * port
  get port(): number {
    return this.config.PORT;
  }

  // * database configuration
  get databaseUrl(): string {
    return this.config.DATABASE_URL;
  }

  get databaseProvider(): DatabaseProvider {
    return this.config.DATABASE_PROVIDER;
  }

  get databaseSsl(): boolean {
    return this.config.DATABASE_SSL;
  }

  // * frontendUrl
  get frontendUrl(): string {
    return this.config.FRONTEND_URL;
  }

  // * jwt configuration

  get jwtSecretKey(): string {
    return this.config.JWT_SECRET_KEY;
  }

  get jwtExpirationTimeRaw(): string {
    return this.config.JWT_EXPIRATION_TIME;
  }

  get jwtExpirationMilliseconds(): number {
    return this.parseDurationToMilliseconds(this.config.JWT_EXPIRATION_TIME);
  }

  get jwtExpirationSeconds(): number {
    return (
      this.parseDurationToMilliseconds(this.config.JWT_EXPIRATION_TIME) / 1000
    );
  }

  get jwtRefreshSecretKey(): string {
    return this.config.JWT_REFRESH_SECRET_KEY;
  }

  get jwtRefreshExpirationMilliseconds(): number {
    return this.parseDurationToMilliseconds(
      this.config.JWT_REFRESH_EXPIRATION_TIME,
    );
  }

  get jwtRefreshExpirationSeconds(): number {
    return (
      this.parseDurationToMilliseconds(
        this.config.JWT_REFRESH_EXPIRATION_TIME,
      ) / 1000
    );
  }

  // * encryption configuration
  get encryptionSecretKey(): string {
    return this.config.ENCRYPTION_KEY;
  }

  // * cors configuration
  get corsAllowedOrigins(): string[] {
    return this.config.CORS_ALLOWED_ORIGINS;
  }

  // * mailer configuration

  get mailProvider(): MailerProvider {
    return this.config.MAILER_PROVIDER;
  }

  get mailerApiKey(): string | undefined {
    return this.config.MAILER_API_KEY;
  }

  get mailerFromEmail(): string {
    return this.config.MAILER_FROM_EMAIL;
  }

  get mailerFromName(): string {
    return this.config.MAILER_FROM_NAME;
  }

  // * green-api configuration
  get greenApiUrl(): string {
    return this.config.GREEN_API_URL;
  }

  get greenApiIdInstance(): string {
    return this.config.GREEN_API_ID_INSTANCE;
  }

  get greenApiTokenInstance(): string | undefined {
    return this.config.GREEN_API_TOKEN_INSTANCE;
  }

  get greenApiWebhookSecret(): string | undefined {
    return this.config.GREEN_API_WEBHOOK_SECRET;
  }

  // * rate limit configuration
  get rateLimitMax(): number {
    return this.config.RATE_LIMIT_MAX;
  }

  get rateLimitTtl(): number {
    return this.config.RATE_LIMIT_TTL;
  }

  // * expose raw tokens
  get getDevTokens(): boolean {
    return !this.isProduction;
  }

  // * node environment configuration
  get isProduction(): boolean {
    return this.config.NODE_ENVIRONMENT === 'production';
  }
  // * Methods private

  // * parse duration to milliseconds

  private parseDurationToMilliseconds(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match?.[1] || !match?.[2]) {
      throw new Error(`Invalid duration: ${duration}`);
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    const multiplier = multipliers[unit];
    if (!multiplier) {
      throw new Error(`Invalid duration: ${duration}`);
    }

    return value * multiplier;
  }

  // * CORS: allowlist in production; dev/test allow all if CORS_ORIGINS unset
  getCorsSettings(): CorsSettings {
    const origins = this.corsAllowedOrigins;
    const origin: boolean | string[] = this.isProduction
      ? origins
      : origins.length > 0
        ? origins
        : true;

    return { origin, credentials: true };
  }
}
