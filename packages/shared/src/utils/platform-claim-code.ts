const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function productSlug(productName: string): string {
  const slug = productName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, 10);
  return slug.length > 0 ? slug : "PLAN";
}

function suffix(random: () => number): string {
  let value = "";
  for (let index = 0; index < 4; index += 1) {
    const pick = Math.floor(random() * ALPHABET.length);
    value += ALPHABET[pick] ?? "X";
  }
  return value;
}

/**
 * Personal claim code when the supplier did not give a transaction number.
 * Example: MS-20261006-GEMINI-K7P2
 */
export function buildPersonalClaimCode(input: {
  startsAt: string;
  productName: string;
  random?: () => number;
}): string {
  const day = input.startsAt.replaceAll("-", "");
  const random = input.random ?? Math.random;
  return `MS-${day}-${productSlug(input.productName)}-${suffix(random)}`;
}
