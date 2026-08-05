/**
 * Builds HTML email bodies for auth transactional mail (Spanish copy).
 */
export class MailTemplates {
  static verification(params: {
    name: string;
    verifyUrl: string;
  }): { subject: string; html: string } {
    return {
      subject: 'Verificá tu correo — Multiservices 360',
      html: `
        <p>Hola ${escapeHtml(params.name)},</p>
        <p>Un administrador creó tu cuenta en Multiservices 360.</p>
        <p>Para activarla y elegir tu contraseña, abrí este enlace (válido 24 horas):</p>
        <p><a href="${params.verifyUrl}">${params.verifyUrl}</a></p>
        <p>Si no esperabas este correo, podés ignorarlo.</p>
      `,
    };
  }

  static passwordReset(params: {
    name: string;
    resetUrl: string;
  }): { subject: string; html: string } {
    return {
      subject: 'Restablecé tu contraseña — Multiservices 360',
      html: `
        <p>Hola ${escapeHtml(params.name)},</p>
        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
        <p>Usá este enlace (válido 1 hora):</p>
        <p><a href="${params.resetUrl}">${params.resetUrl}</a></p>
        <p>Si no pediste este cambio, ignorá este correo.</p>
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
