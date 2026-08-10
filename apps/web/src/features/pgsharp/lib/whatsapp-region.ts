export type WhatsappRegion = {
  iso: string;
  flag: string;
  label: string;
  dial: string;
};

/** Longest dial codes first so +591 matches before +59, etc. */
const DIAL_REGIONS: Array<{ dial: string; iso: string; label: string }> = [
  { dial: '591', iso: 'BO', label: 'Bolivia' },
  { dial: '595', iso: 'PY', label: 'Paraguay' },
  { dial: '598', iso: 'UY', label: 'Uruguay' },
  { dial: '593', iso: 'EC', label: 'Ecuador' },
  { dial: '57', iso: 'CO', label: 'Colombia' },
  { dial: '56', iso: 'CL', label: 'Chile' },
  { dial: '55', iso: 'BR', label: 'Brasil' },
  { dial: '54', iso: 'AR', label: 'Argentina' },
  { dial: '52', iso: 'MX', label: 'México' },
  { dial: '51', iso: 'PE', label: 'Perú' },
  { dial: '34', iso: 'ES', label: 'España' },
  { dial: '1', iso: 'US', label: 'EE.UU./Canadá' },
];

function isoToFlag(iso: string): string {
  const code = iso.toUpperCase();
  if (code.length !== 2) return '🏳️';
  const A = 0x1f1e6;
  return String.fromCodePoint(
    ...[...code].map((c) => A + (c.charCodeAt(0) - 65)),
  );
}

/**
 * Infer region/flag from E.164 WhatsApp (e.g. +59160530004 → 🇧🇴 BO).
 * Defaults to Bolivia when unknown (primary market).
 */
export function regionFromWhatsapp(
  whatsapp: string | null | undefined,
): WhatsappRegion {
  const digits = (whatsapp ?? '').replace(/\D/g, '');
  if (!digits) {
    return { iso: 'BO', flag: isoToFlag('BO'), label: 'Bolivia', dial: '591' };
  }

  for (const region of DIAL_REGIONS) {
    if (digits.startsWith(region.dial)) {
      return {
        iso: region.iso,
        flag: isoToFlag(region.iso),
        label: region.label,
        dial: region.dial,
      };
    }
  }

  return { iso: 'BO', flag: isoToFlag('BO'), label: 'Bolivia', dial: '591' };
}
