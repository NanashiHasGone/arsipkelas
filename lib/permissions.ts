import type { Peran } from "./types";

export const PERAN_LABEL: Record<Peran, string> = {
  mahasiswa: "Mahasiswa (lihat)",
  pengelola: "Pengelola (edit)",
};

/** Single source of truth for edit rights. */
export function canEdit(peran: Peran): boolean {
  return peran === "pengelola";
}
