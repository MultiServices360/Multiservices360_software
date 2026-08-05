export type MailMessage = {
  to: string;
  subject: string;
  html: string;
};

/**
 * Port for sending transactional email.
 * Implemented by Resend (or future providers) in infrastructure.
 */
export abstract class Mailer {
  abstract send(message: MailMessage): Promise<void>;
}
