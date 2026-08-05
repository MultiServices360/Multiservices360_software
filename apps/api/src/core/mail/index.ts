export { MailModule } from './mail.module.js';
export { Mailer } from './domain/mailer.js';
export { MailOutboxRepository } from './domain/mail-outbox.repository.js';
export { MailTemplates } from './infrastructure/mail.templates.js';
export type {
  MailOutboxPayload,
  MailOutboxRecord,
  MailOutboxType,
  CreateMailOutboxInput,
} from './domain/mail-outbox.repository.js';
