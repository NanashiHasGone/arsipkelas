import type { ArsipData, Course } from "@/lib/types";

const seedCourses: Course[] = [
  {
    id: "c_ppt",
    nama: "Pengkajian dan Penerapan Teknologi",
    kode: "PTT3101",
    dosen: "Dr. Rina Kusumawati",
    label: "netral",
  },
  {
    id: "c_jarkom",
    nama: "Jaringan Komputer",
    kode: "PTT3202",
    dosen: "Ir. Bayu Pratama",
    label: "netral",
  },
  {
    id: "c_basdat",
    nama: "Basis Data",
    kode: "PTT3203",
    dosen: "Sari Melati, M.Kom.",
    label: "netral",
  },
  {
    id: "c_pemweb",
    nama: "Pemrograman Web",
    kode: "PTT3204",
    dosen: "Andi Nugroho, M.T.",
    label: "netral",
  },
  {
    id: "c_sdata",
    nama: "Struktur Data",
    kode: "PTT3205",
    dosen: "Dewi Anggraini, M.Kom.",
    label: "netral",
  },
];

/**
 * First-run data: sample courses stay so the entry form works immediately,
 * but the archive itself starts completely empty.
 */
export function createInitialData(): ArsipData {
  return { version: 1, isSeed: false, courses: seedCourses, entries: [] };
}

export function createEmptyData(): ArsipData {
  return { version: 1, isSeed: false, courses: [], entries: [] };
}
