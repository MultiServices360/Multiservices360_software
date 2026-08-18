export { MailModule } from './mail.module';
export { Mailer } from './domain/mailer';
export { MailOutboxRepository } from './domain/mail-outbox.repository';
export { MailTemplates } from './infrastructure/mail.templates';
export type {
  MailTemplateResult,
  VerificationTemplateParams,
  PasswordResetTemplateParams,
} from './infrastructure/mail.templates';
export type {
  MailOutboxPayload,
  MailOutboxRecord,
  MailOutboxType,
  CreateMailOutboxInput,
} from './domain/mail-outbox.repository';
