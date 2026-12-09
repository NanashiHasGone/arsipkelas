import type { Jenis, Sumber, StatusPengerjaan } from "./types";

export const STORAGE_KEY = "arsipkelas:v3";
export const PROGRESS_KEY = "arsipkelas:v3:progress";
export const PROFILE_KEY = "arsipkelas:v3:profile";
export const ROLE_KEY = "arsipkelas:v3:role";

/** Older keys, read once so demo rows can be cleaned without losing user data. */
export const LEGACY_STORAGE_KEYS = ["arsipkelas:v2", "arsipkelas:v1"];
export const LEGACY_PROGRESS_KEYS = ["arsipkelas:v2:progress", "arsipkelas:v1:progress"];

/** Entry ids that belonged to the demo seed of the previous version. */
export const LEGACY_SEED_ENTRY_IDS = new Set([
  "e_01",
  "e_02",
  "e_03",
  "e_04",
  "e_05",
  "e_06",
  "e_07",
  "e_08",
  "e_09",
  "e_10",
  "e_11",
  "e_12",
  "e_13",
  "e_14",
  "e_15",
  "e_16",
  "e_17",
  "e_18",
  "e_19",
  "e_20",
  "e_21",
]);

export const PIN_DEMO = "komti2026";
export const MAX_PERTEMUAN = 16;
export const MAX_ISI_TEKS = 5000;

export const SUMBER_LABEL: Record<Sumber, string> = {
  drive: "Google Drive",
  elearning: "E-learning",
  whatsapp: "Grup WhatsApp",
  berkas: "Berkas",
  lainnya: "Lainnya",
};

export const SUMBER_OPTIONS: Sumber[] = ["drive", "elearning", "berkas", "lainnya"];

export const JENIS_LABEL: Record<Jenis, string> = {
  materi: "Materi",
  tugas: "Tugas",
};

export const STATUS_LABEL: Record<StatusPengerjaan, string> = {
  belum: "Belum",
  selesai: "Sudah",
};
