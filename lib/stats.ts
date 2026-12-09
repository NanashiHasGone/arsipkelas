import type { ArsipData } from "./types";

export interface ArsipStats {
  total: number;
  tugas: number;
  courses: number;
}

export function getArsipStats(data: ArsipData): ArsipStats {
  let tugas = 0;
  for (const entry of data.entries) {
    if (entry.jenis === "tugas") tugas += 1;
  }
  return {
    total: data.entries.length,
    tugas,
    courses: data.courses.length,
  };
}
