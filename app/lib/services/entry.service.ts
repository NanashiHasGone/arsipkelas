import { z } from "zod";
import type { ArsipData, Course, Entry, EntryDraft, EntryInput, Jenis, Sumber } from "../types";
import { berkasMetaSchema, jenisSchema, sumberSchema } from "../schema";
import { fail, ok, type Result } from "../result";
import { uid } from "../id";
import { isoFromDraft } from "../date";
import { fieldErrorsFrom } from "../schema";
import { MAX_ISI_TEKS } from "../constants";

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** WhatsApp links are rejected: invites expire and are not a stable class archive. */
export function isWhatsappUrl(value: string): boolean {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return host === "wa.me" || host === "whatsapp.com" || host.endsWith(".whatsapp.com");
  } catch {
    return false;
  }
}

const entryDraftSchema = z
  .object({
    judul: z
      .string()
      .trim()
      .min(3, "Judul minimal 3 karakter.")
      .max(120, "Judul maksimal 120 karakter."),
    courseId: z.string().min(1, "Pilih mata kuliah."),
    jenis: jenisSchema,
    pertemuan: z
      .string()
      .refine(
        (value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 16,
        "Pertemuan harus 1 sampai 16.",
      ),
    url: z.string(),
    isiTeks: z.string().max(MAX_ISI_TEKS, `Isi tugas maksimal ${MAX_ISI_TEKS} karakter.`),
    berkas: berkasMetaSchema.optional(),
    sumber: sumberSchema,
    tenggatTanggal: z.string(),
    tenggatJam: z.string(),
    catatan: z.string().max(400, "Catatan maksimal 400 karakter."),
    ditambahkanOleh: z
      .string()
      .trim()
      .min(1, "Isi nama penambah data.")
      .max(60, "Nama maksimal 60 karakter."),
  })
  .superRefine((draft, ctx) => {
    const hasUrl = Boolean(draft.url.trim());
    const hasText = Boolean(draft.isiTeks.trim());
    const hasFile = Boolean(draft.berkas);

    if (draft.jenis === "materi" && !hasUrl && !hasFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["url"],
        message: "Materi wajib punya tautan atau berkas.",
      });
    }

    if (draft.sumber === "berkas" && !hasFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sumber"],
        message: "Pilih berkas atau ganti sumber.",
      });
    }

    if (hasUrl) {
      const normalized = normalizeUrl(draft.url);
      if (!isHttpUrl(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["url"],
          message: "Tautan harus berupa URL http/https yang valid.",
        });
      } else if (isWhatsappUrl(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["url"],
          message: "Tautan WhatsApp tidak didukung. Pakai Drive, e-learning, atau isi teks.",
        });
      }
    }

    if (draft.jenis === "tugas") {
      if (!hasUrl && !hasText && !hasFile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["isiTeks"],
          message: "Isi tautan, lampirkan berkas, atau tulis isi tugas.",
        });
      }
      if (!draft.tenggatTanggal) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tenggat"],
          message: "Tanggal tenggat wajib untuk tugas.",
        });
      } else if (!draft.tenggatJam) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tenggat"],
          message: "Jam tenggat wajib untuk tugas.",
        });
      } else if (!isoFromDraft(draft.tenggatTanggal, draft.tenggatJam)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tenggat"],
          message: "Tenggat tidak valid.",
        });
      }
    }
  });

export function validateEntryDraft(
  draft: EntryDraft,
  courses: Course[],
): Result<EntryInput> {
  const normalized: EntryDraft = { ...draft, url: normalizeUrl(draft.url) };
  const parsed = entryDraftSchema.safeParse(normalized);
  if (!parsed.success) {
    return fail("Periksa kembali isian formulir.", fieldErrorsFrom(parsed.error));
  }

  if (!courses.some((course) => course.id === parsed.data.courseId)) {
    return fail("Mata kuliah tidak ditemukan.", { courseId: "Pilih mata kuliah yang tersedia." });
  }

  const parsedDraft = parsed.data;
  const tenggat =
    parsedDraft.jenis === "tugas"
      ? isoFromDraft(parsedDraft.tenggatTanggal, parsedDraft.tenggatJam) ?? undefined
      : undefined;

  const sumber = parsedDraft.berkas
    ? "berkas"
    : parsedDraft.sumber === "berkas"
      ? "lainnya"
      : (parsedDraft.sumber as Sumber);

  return ok({
    judul: parsedDraft.judul,
    courseId: parsedDraft.courseId,
    jenis: parsedDraft.jenis as Jenis,
    pertemuan: Number(parsedDraft.pertemuan),
    url: parsedDraft.url || undefined,
    isiTeks: parsedDraft.isiTeks.trim() || undefined,
    berkas: parsedDraft.berkas,
    sumber,
    tenggat,
    catatan: parsedDraft.catatan.trim() || undefined,
    ditambahkanOleh: parsedDraft.ditambahkanOleh,
  });
}

export function findDuplicateUrl(
  entries: Entry[],
  url: string,
  excludeId?: string,
): Entry | undefined {
  const target = normalizeUrl(url).toLowerCase();
  if (!target) return undefined;
  return entries.find(
    (entry) =>
      entry.id !== excludeId &&
      Boolean(entry.url) &&
      normalizeUrl(entry.url ?? "").toLowerCase() === target,
  );
}

export function buildEntry(input: EntryInput, now: Date = new Date()): Entry {
  const stamp = now.toISOString();
  return {
    id: uid("e"),
    courseId: input.courseId,
    judul: input.judul,
    jenis: input.jenis,
    pertemuan: input.pertemuan,
    url: input.url,
    isiTeks: input.isiTeks,
    berkas: input.berkas,
    sumber: input.berkas ? "berkas" : input.sumber,
    tenggat: input.tenggat,
    catatan: input.catatan,
    ditambahkanOleh: input.ditambahkanOleh,
    dibuatPada: stamp,
    diubahPada: stamp,
    tautanBermasalah: false,
  };
}

export function applyEntryUpdate(
  data: ArsipData,
  entryId: string,
  input: EntryInput,
  now: Date = new Date(),
): Result<ArsipData> {
  const existing = data.entries.find((entry) => entry.id === entryId);
  if (!existing) return fail("Entri tidak ditemukan.");
  const updated: Entry = {
    ...existing,
    ...input,
    id: existing.id,
    dibuatPada: existing.dibuatPada,
    diubahPada: now.toISOString(),
  };
  return ok({
    ...data,
    isSeed: false,
    entries: data.entries.map((entry) => (entry.id === entryId ? updated : entry)),
  });
}

export function removeEntryFromData(data: ArsipData, entryId: string): ArsipData {
  return { ...data, entries: data.entries.filter((entry) => entry.id !== entryId) };
}

export function setProblemFlag(
  data: ArsipData,
  entryId: string,
  value: boolean,
  now: Date = new Date(),
): ArsipData {
  return {
    ...data,
    entries: data.entries.map((entry) =>
      entry.id === entryId
        ? { ...entry, tautanBermasalah: value, diubahPada: now.toISOString() }
        : entry,
    ),
  };
}
