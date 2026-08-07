export type PgsharpWhatsAppTemplateInput = {
  pgsharpKey: string;
  claimId: string;
  acquiredAt: Date;
  durationLabel?: string;
};

function formatDateEs(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = String(date.getUTCFullYear()).slice(-2);
  return `${day}/${month}/${year}`;
}

/** Spanish WhatsApp delivery message — copy only, never auto-send. */
export function buildPgsharpWhatsAppTemplate(
  input: PgsharpWhatsAppTemplateInput,
): string {
  const duration = input.durationLabel ?? "1 Mes";
  const acquired = formatDateEs(input.acquiredAt);

  return [
    "🎮 ¡GRACIAS POR TU COMPRA EN MULTISERVICES360! 🎮",
    "",
    "Aquí tienes los datos de tu servicio activo:",
    "",
    "📱 Servicio: PGSharp (1 Dispositivo)",
    `📅 Adquirido el: ${acquired}`,
    `⏳ Duración: ${duration}`,
    "",
    `🔑 Key de Activación: ${input.pgsharpKey}`,
    "",
    "━━━━━━━━━━━━━━━━━━━━━",
    "",
    "⚠️ INFORMACIÓN IMPORTANTE PARA RECLAMOS ⚠️",
    "Para cualquier consulta, soporte o reclamo sobre tu servicio, debes proporcionar obligatoriamente tu ID de Reclamos. Sin este código no se podrá procesar tu solicitud:",
    "",
    `🆔 ID de Reclamos: ${input.claimId}`,
    "",
    "Importante si adquiriste (1 mes 1 dispositivo) no coloques en mas dispositivos, evita problemas gracias.",
  ].join("\n");
}
