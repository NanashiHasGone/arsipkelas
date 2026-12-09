import { z } from "zod";
import { MAX_ISI_TEKS } from "./constants";

export const sumberSchema = z.enum(["drive", "elearning", "whatsapp", "berkas", "lainnya"]);
export const berkasModeSchema = z.enum(["lokal", "demo"]);
export const jenisSchema = z.enum(["materi", "tugas"]);
export const statusSchema = z.enum(["belum", "selesai"]);

const iso = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "Tanggal tidak valid",
});

const httpUrl = z.string().refine(
  (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  },
  { message: "Tautan harus http/https" },
);

export const courseRecordSchema = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
  kode: z.string().optional(),
  dosen: z.string().optional(),
  label: z.string().min(1),
});

export const berkasMetaSchema = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
  ukuran: z.number().int().min(0),
  tipe: z.string(),
  mode: berkasModeSchema,
});

export const entryRecordSchema = z
  .object({
    id: z.string().min(1),
    courseId: z.string().min(1),
    judul: z.string().min(1),
    jenis: jenisSchema,
    pertemuan: z.number().int().min(1).max(16),
    url: httpUrl.optional(),
    isiTeks: z.string().max(MAX_ISI_TEKS).optional(),
    berkas: berkasMetaSchema.optional(),
    sumber: sumberSchema,
    tenggat: iso.optional(),
    catatan: z.string().optional(),
    ditambahkanOleh: z.string().min(1),
    dibuatPada: iso,
    diubahPada: iso,
    tautanBermasalah: z.boolean(),
  })
  .superRefine((entry, ctx) => {
    const hasUrl = Boolean(entry.url?.trim());
    const hasText = Boolean(entry.isiTeks?.trim());
    const hasFile = Boolean(entry.berkas);
    if (!hasUrl && !hasText && !hasFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["url"],
        message: "Entri butuh tautan, berkas, atau isi teks.",
      });
    }
  });

export const kelasSchema = z.object({
  nama: z.string().trim().min(1).max(40),
  prodi: z.string().trim().min(1).max(60),
  fakultas: z.string().trim().min(1).max(60),
  kode: z.string().trim().min(4).max(12),
});

export const arsipDataSchema = z.object({
  version: z.literal(1),
  isSeed: z.boolean(),
  courses: z.array(courseRecordSchema),
  entries: z.array(entryRecordSchema),
  kelas: kelasSchema.optional(),
});

export const progressSchema = z.record(z.string(), statusSchema);
export const profilSchema = z.object({ nama: z.string() });

export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
    if (issue.path.length === 0 && !out.form) out.form = issue.message;
  }
  return out;
}
