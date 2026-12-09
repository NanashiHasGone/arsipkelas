import { z } from "zod";
import type { ArsipData, Course, CourseDraft } from "../types";
import { fail, ok, type Result } from "../result";
import { uid } from "../id";
import { fieldErrorsFrom } from "../schema";
import { normalizeCourseLabel } from "../course-color";

const courseDraftSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama mata kuliah minimal 2 karakter.")
    .max(60, "Nama mata kuliah maksimal 60 karakter."),
  kode: z.string().trim().max(12, "Kode maksimal 12 karakter."),
  dosen: z.string().trim().max(60, "Nama dosen maksimal 60 karakter."),
  label: z.string().trim().max(30).optional(),
});

export interface CourseInput {
  nama: string;
  kode?: string;
  dosen?: string;
  label: string;
}

export function validateCourseDraft(
  draft: CourseDraft,
  courses: Course[],
  excludeId?: string,
): Result<CourseInput> {
  const parsed = courseDraftSchema.safeParse(draft);
  if (!parsed.success) {
    return fail("Periksa kembali isian mata kuliah.", fieldErrorsFrom(parsed.error));
  }
  const duplicate = courses.find(
    (course) =>
      course.id !== excludeId &&
      course.nama.trim().toLowerCase() === parsed.data.nama.toLowerCase(),
  );
  if (duplicate) {
    return fail("Mata kuliah sudah ada.", { nama: "Nama mata kuliah sudah dipakai." });
  }
  return ok({
    nama: parsed.data.nama,
    kode: parsed.data.kode || undefined,
    dosen: parsed.data.dosen || undefined,
    label: normalizeCourseLabel(parsed.data.label),
  });
}

export function buildCourse(input: CourseInput): Course {
  return {
    id: uid("c"),
    nama: input.nama,
    kode: input.kode,
    dosen: input.dosen,
    label: input.label,
  };
}

export function applyCourseUpdate(
  data: ArsipData,
  courseId: string,
  input: CourseInput,
): Result<ArsipData> {
  const existing = data.courses.find((course) => course.id === courseId);
  if (!existing) return fail("Mata kuliah tidak ditemukan.");
  return ok({
    ...data,
    isSeed: false,
    courses: data.courses.map((course) =>
      course.id === courseId ? { ...course, ...input } : course,
    ),
  });
}

export function countEntriesForCourse(data: ArsipData, courseId: string): number {
  return data.entries.filter((entry) => entry.courseId === courseId).length;
}

export function removeCourseFromData(
  data: ArsipData,
  courseId: string,
): { data: ArsipData; affected: number; removedEntryIds: string[] } {
  const removed = data.entries.filter((entry) => entry.courseId === courseId);
  return {
    affected: removed.length,
    removedEntryIds: removed.map((entry) => entry.id),
    data: {
      ...data,
      isSeed: false,
      courses: data.courses.filter((course) => course.id !== courseId),
      entries: data.entries.filter((entry) => entry.courseId !== courseId),
    },
  };
}
