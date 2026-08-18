export type MailTemplateResult = {
  subject: string;
  html: string;
};

export type VerificationTemplateParams = {
  name: string;
  verifyUrl: string;
};

export type PasswordResetTemplateParams = {
  name: string;
  resetUrl: string;
};

/**
 * Builds HTML email bodies for auth transactional mail (Spanish copy).
 */
export class MailTemplates {
  static verification(params: VerificationTemplateParams): MailTemplateResult {
    const { name, verifyUrl } = params;

    return {
      subject: 'Verificación de correo — Multiservices 360',
      html: `
        <p>Hola ${escapeHtml(name)},</p>
        <p>Correo de confirmación de multiservices 360.</p>
        <p>Para activar la cuenta y elegir tu contraseña, puedes usar este enlace (válido 24 horas):</p>
        <p><a href="${verifyUrl}">${verifyUrl}</a></p>
        <p>Si no esperabas este correo, puedes ignorarlo.</p>
      `,
    };
  }

  static passwordReset(
    params: PasswordResetTemplateParams,
  ): MailTemplateResult {
    const { name, resetUrl } = params;

    return {
      subject: 'Restablecimiento de contraseña — Multiservices 360',
      html: `
        <p>Hola ${escapeHtml(name)},</p>
        <p>Correo de restablecimiento de contraseña de multiservices 360.</p>
        <p>Puedes usar este enlace (válido 1 hora):</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
      `,
    };
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
