/** License / KEY strings as pasted from WhatsApp: spaces and optional hyphens. */
export function gamingLicenseSearchTerms(raw: string): string[] {
  const collapsed = raw.trim().replace(/\s+/g, '');
  if (!collapsed) return [];

  const compact = collapsed.replace(/-/g, '');
  const terms = new Set<string>([collapsed]);
  if (compact.length > 0 && compact !== collapsed) {
    terms.add(compact);
  }

  if (/^[0-9a-fA-F]{32}$/.test(compact)) {
    const hyphenated = [
      compact.slice(0, 8),
      compact.slice(8, 12),
      compact.slice(12, 16),
      compact.slice(16, 20),
      compact.slice(20),
    ].join('-');
    terms.add(hyphenated);
  }

  return [...terms];
}
