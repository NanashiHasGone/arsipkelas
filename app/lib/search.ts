import type { Course, Entry, FilterArsip, ProgressMap } from "./types";
import { sortByDeadlineAsc } from "./deadline";

export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function entryHaystack(entry: Entry, course: Course | undefined): string {
  return [
    entry.judul,
    course?.nama ?? "",
    course?.kode ?? "",
    `pertemuan ke-${entry.pertemuan}`,
    entry.catatan ?? "",
    entry.isiTeks ?? "",
    entry.berkas?.nama ?? "",
  ].join(" ");
}

/** Every token of the query must appear in the entry (AND search). */
export function entryMatches(
  entry: Entry,
  course: Course | undefined,
  query: string,
): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = normalizeText(entryHaystack(entry, course));
  return tokens.every((token) => haystack.includes(token));
}

export const EMPTY_FILTER: FilterArsip = {
  q: "",
  courseId: "",
  jenis: "",
  pertemuan: "",
  sumber: "",
  status: "",
  bermasalah: false,
  sort: "terbaru",
};

export function countActiveFilters(filter: FilterArsip): number {
  let count = 0;
  if (filter.q.trim()) count += 1;
  if (filter.courseId) count += 1;
  if (filter.jenis) count += 1;
  if (filter.pertemuan) count += 1;
  if (filter.sumber) count += 1;
  if (filter.status) count += 1;
  if (filter.bermasalah) count += 1;
  return count;
}

export function hasActiveFilters(filter: FilterArsip): boolean {
  return countActiveFilters(filter) > 0;
}

/** Apply search, every filter, and the chosen ordering. Pure and testable. */
export function filterEntries(
  entries: Entry[],
  courses: Course[],
  progress: ProgressMap,
  filter: FilterArsip,
): Entry[] {
  const courseMap = new Map(courses.map((course) => [course.id, course]));

  const result = entries.filter((entry) => {
    if (!entryMatches(entry, courseMap.get(entry.courseId), filter.q)) return false;
    if (filter.courseId && entry.courseId !== filter.courseId) return false;
    if (filter.jenis && entry.jenis !== filter.jenis) return false;
    if (filter.pertemuan && String(entry.pertemuan) !== filter.pertemuan) return false;
    if (filter.sumber && entry.sumber !== filter.sumber) return false;
    if (filter.bermasalah && !entry.tautanBermasalah) return false;
    if (filter.status) {
      if (entry.jenis !== "tugas") return false;
      const status = progress[entry.id] ?? "belum";
      if (status !== filter.status) return false;
    }
    return true;
  });

  if (filter.sort === "az") {
    result.sort((a, b) => a.judul.localeCompare(b.judul, "id"));
  } else if (filter.sort === "tenggat") {
    result.sort((a, b) => {
      if (a.jenis === "tugas" && b.jenis !== "tugas") return -1;
      if (a.jenis !== "tugas" && b.jenis === "tugas") return 1;
      if (a.jenis === "tugas" && b.jenis === "tugas") return sortByDeadlineAsc(a, b);
      return Date.parse(b.dibuatPada) - Date.parse(a.dibuatPada);
    });
  } else {
    result.sort((a, b) => Date.parse(b.dibuatPada) - Date.parse(a.dibuatPada));
  }

  return result;
}
