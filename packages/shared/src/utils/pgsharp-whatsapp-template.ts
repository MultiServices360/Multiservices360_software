export type PgsharpWhatsAppTemplateInput = {
  pgsharpKey: string;
  claimId: string;
  acquiredAt: Date | string;
  durationLabel?: string;
};

export function formatDateEs(date: Date | string): string {
  if (typeof date === "string") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (match && match[1] && match[2] && match[3]) {
      return `${match[3]}/${match[2]}/${match[1]}`;
    }
    date = new Date(date);
  }
  // If stored as UTC midnight (e.g. date-only DB timestamps)
  if (
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0 &&
    date.getUTCSeconds() === 0
  ) {
    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const year = String(date.getUTCFullYear());
    return `${day}/${month}/${year}`;
  }
  // Otherwise use local components to avoid UTC timezone day-shift
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());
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
    "📱 Servicio: PGSharp (1 cuenta Pokémon GO)",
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
    "⚠️ NORMATIVA DE USO:",
    "Esta KEY es para UNA sola cuenta de Pokémon GO.",
    "Prohibido usarla en modo dual / apps clonadas (varias cuentas en el mismo celular).",
    "Prohibido usarla en más de un dispositivo.",
    "Si se detecta uso compartido, el servicio se cancela sin derecho a reembolso o reposición.",
  ].join("\n");
}

/** Quick single-line template for direct key delivery */
export function buildPgsharpDirectKeyTemplate(pgsharpKey: string): string {
  return `key directo -> ${pgsharpKey} | 1 cuenta Pokémon GO (sin dual, 1 dispositivo)`;
}
