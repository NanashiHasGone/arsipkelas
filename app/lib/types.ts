export type Sumber = "drive" | "elearning" | "whatsapp" | "berkas" | "lainnya";
export type Jenis = "materi" | "tugas";
export type StatusPengerjaan = "belum" | "selesai";
export type Peran = "mahasiswa" | "pengelola";
export type SortArsip = "terbaru" | "az" | "tenggat";

export interface Course {
  id: string;
  nama: string;
  kode?: string;
  dosen?: string;
  label: string;
}

export type BerkasMode = "lokal" | "demo";

export interface BerkasMeta {
  id: string;
  nama: string;
  ukuran: number;
  tipe: string;
  mode: BerkasMode;
}

export interface Entry {
  id: string;
  courseId: string;
  judul: string;
  jenis: Jenis;
  pertemuan: number;
  url?: string;
  isiTeks?: string;
  berkas?: BerkasMeta;
  sumber: Sumber;
  tenggat?: string;
  catatan?: string;
  ditambahkanOleh: string;
  dibuatPada: string;
  diubahPada: string;
  tautanBermasalah: boolean;
}

export interface Kelas {
  nama: string;
  prodi: string;
  fakultas: string;
  kode: string;
}

export interface KelasDraft {
  nama: string;
  prodi: string;
  fakultas: string;
}

export interface ArsipData {
  version: 1;
  isSeed: boolean;
  courses: Course[];
  entries: Entry[];
  kelas?: Kelas;
}

export type ProgressMap = Record<string, StatusPengerjaan>;

export interface Profil {
  nama: string;
}

export interface FilterArsip {
  q: string;
  courseId: string;
  jenis: "" | Jenis;
  pertemuan: string;
  sumber: "" | Sumber;
  status: "" | StatusPengerjaan;
  bermasalah: boolean;
  sort: SortArsip;
}

export interface EntryDraft {
  judul: string;
  courseId: string;
  jenis: Jenis;
  pertemuan: string;
  url: string;
  isiTeks: string;
  berkas?: BerkasMeta;
  sumber: Sumber;
  tenggatTanggal: string;
  tenggatJam: string;
  catatan: string;
  ditambahkanOleh: string;
}

export interface CourseDraft {
  nama: string;
  kode: string;
  dosen: string;
  label: string;
}

export interface EntryInput {
  judul: string;
  courseId: string;
  jenis: Jenis;
  pertemuan: number;
  url?: string;
  isiTeks?: string;
  berkas?: BerkasMeta;
  sumber: Sumber;
  tenggat?: string;
  catatan?: string;
  ditambahkanOleh: string;
}
