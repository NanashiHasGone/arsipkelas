/** Tiny unique id generator; works in browser and Node (tests). */
export function uid(prefix = "e"): string {
  const cryptoObj = typeof globalThis.crypto !== "undefined" ? globalThis.crypto : null;
  const random =
    cryptoObj && "randomUUID" in cryptoObj
      ? cryptoObj.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}
