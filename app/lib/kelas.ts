/** Class identity helpers. Codes are local demo identifiers (no backend). */

export const KELAS_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const KELAS_CODE_LENGTH = 6;

export function normalizeKelasCode(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isKelasCodeValid(value: string): boolean {
  const code = normalizeKelasCode(value);
  return code.length >= 4 && code.length <= 12 && /^[A-Z0-9]+$/.test(code);
}

export function createKelasCode(length: number = KELAS_CODE_LENGTH): string {
  const out: string[] = [];
  const alphabet = KELAS_CODE_ALPHABET;
  const bytes = new Uint32Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i += 1) out.push(alphabet[bytes[i] % alphabet.length]);
    return out.join("");
  }
  // Fallback (non-crypto) keeps the app usable in unusual environments.
  for (let i = 0; i < length; i += 1) out.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
  return out.join("");
}

export function buildKelasLink(origin: string, kode: string): string {
  const cleanOrigin = origin.replace(/\/$/, "");
  return `${cleanOrigin}/k?kode=${encodeURIComponent(normalizeKelasCode(kode))}`;
}
