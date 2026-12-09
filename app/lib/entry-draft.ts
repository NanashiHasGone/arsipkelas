import type { Course, Entry, EntryDraft } from "./types";
import { draftDate, draftTime } from "./date";

/** Sentinel course value used when the form creates a course on the fly. */
export const NEW_COURSE = "__new";

/**
 * Build the editable draft for the entry form.
 *
 * Existing attachments must be carried over: without `berkas`, editing an
 * entry whose content only lives in the uploaded file would fail validation
 * and silently drop the attachment on save.
 */
export function createEntryDraft(
  initial: Entry | null,
  courses: Course[],
  defaultCourseId: string | undefined,
  nama: string,
): EntryDraft {
  if (initial) {
    return {
      judul: initial.judul,
      courseId: initial.courseId,
      jenis: initial.jenis,
      pertemuan: String(initial.pertemuan),
      url: initial.url ?? "",
      isiTeks: initial.isiTeks ?? "",
      berkas: initial.berkas ? { ...initial.berkas } : undefined,
      sumber: initial.sumber,
      tenggatTanggal: initial.tenggat ? draftDate(initial.tenggat) : "",
      tenggatJam: initial.tenggat ? draftTime(initial.tenggat) : "",
      catatan: initial.catatan ?? "",
      ditambahkanOleh: initial.ditambahkanOleh,
    };
  }
  return {
    judul: "",
    courseId: defaultCourseId ?? courses[0]?.id ?? NEW_COURSE,
    jenis: "materi",
    pertemuan: "1",
    url: "",
    isiTeks: "",
    sumber: "lainnya",
    tenggatTanggal: "",
    tenggatJam: "",
    catatan: "",
    ditambahkanOleh: nama || "Pengelola kelas",
  };
}
