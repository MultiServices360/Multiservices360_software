export const MAILER_PROVIDER = {
  RESEND: 'resend',
} as const;

export type MailerProvider =
  (typeof MAILER_PROVIDER)[keyof typeof MAILER_PROVIDER];

export const MailerProviderList = Object.values(MAILER_PROVIDER) as [
  MailerProvider,
  ...MailerProvider[],
];
