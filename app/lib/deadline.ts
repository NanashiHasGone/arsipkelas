import type { Entry, ProgressMap } from "./types";
import { isoToDayIndex, jakartaDayIndex } from "./date";

export type DeadlineTone = "overdue" | "today" | "soon" | "safe";

export interface DeadlineStatus {
  code: "TERLEWAT" | "HARI INI" | "H-1" | "H-3" | "AMAN";
  tone: DeadlineTone;
  days: number;
}

/** Status label for a deadline, based on Jakarta calendar days. */
export function getDeadlineStatus(tenggat: string, now: Date): DeadlineStatus {
  const days = isoToDayIndex(tenggat) - jakartaDayIndex(now);
  if (days < 0) return { code: "TERLEWAT", tone: "overdue", days };
  if (days === 0) return { code: "HARI INI", tone: "today", days };
  if (days === 1) return { code: "H-1", tone: "soon", days };
  if (days <= 3) return { code: "H-3", tone: "safe", days };
  return { code: "AMAN", tone: "safe", days };
}

/** Human countdown: "2 hari lagi", "5 jam lagi", "Terlewat 3 hari". */
export function getCountdown(tenggat: string, now: Date): string {
  const target = new Date(tenggat);
  const dayDiff = isoToDayIndex(tenggat) - jakartaDayIndex(now);
  if (dayDiff < 0) return `Terlewat ${Math.abs(dayDiff)} hari`;
  if (dayDiff === 0) {
    const ms = target.getTime() - now.getTime();
    if (ms < 0) return "Jam tenggat sudah lewat";
    const hours = Math.ceil(ms / 3_600_000);
    return hours <= 1 ? "Kurang dari 1 jam lagi" : `${hours} jam lagi`;
  }
  return `${dayDiff} hari lagi`;
}

export function sortByDeadlineAsc(a: Entry, b: Entry): number {
  const av = a.tenggat ? Date.parse(a.tenggat) : Number.POSITIVE_INFINITY;
  const bv = b.tenggat ? Date.parse(b.tenggat) : Number.POSITIVE_INFINITY;
  if (av !== bv) return av - bv;
  return a.judul.localeCompare(b.judul, "id");
}

export function isSelesai(progress: ProgressMap, entryId: string): boolean {
  return progress[entryId] === "selesai";
}

export type DeadlineGroupKey = "terlewat" | "hariIni" | "mingguIni" | "nanti" | "selesai";

export interface DeadlineGroup {
  key: DeadlineGroupKey;
  title: string;
}

export const DEADLINE_GROUPS: DeadlineGroup[] = [
  { key: "terlewat", title: "Terlewat" },
  { key: "hariIni", title: "Hari ini" },
  { key: "mingguIni", title: "Minggu ini" },
  { key: "nanti", title: "Nanti" },
  { key: "selesai", title: "Sudah" },
];

export type DeadlineBuckets = Record<DeadlineGroupKey, Entry[]>;

/** Split tasks into deadline buckets. Finished tasks never count as overdue. */
export function groupDeadlines(
  entries: Entry[],
  progress: ProgressMap,
  now: Date,
): DeadlineBuckets {
  const buckets: DeadlineBuckets = {
    terlewat: [],
    hariIni: [],
    mingguIni: [],
    nanti: [],
    selesai: [],
  };

  for (const entry of entries) {
    if (entry.jenis !== "tugas" || !entry.tenggat) continue;
    if (isSelesai(progress, entry.id)) {
      buckets.selesai.push(entry);
      continue;
    }
    const days = isoToDayIndex(entry.tenggat) - jakartaDayIndex(now);
    if (days < 0) buckets.terlewat.push(entry);
    else if (days === 0) buckets.hariIni.push(entry);
    else if (days <= 7) buckets.mingguIni.push(entry);
    else buckets.nanti.push(entry);
  }

  buckets.terlewat.sort(sortByDeadlineAsc);
  buckets.hariIni.sort(sortByDeadlineAsc);
  buckets.mingguIni.sort(sortByDeadlineAsc);
  buckets.nanti.sort(sortByDeadlineAsc);
  buckets.selesai.sort((a, b) => sortByDeadlineAsc(b, a));

  return buckets;
}

export interface DeadlineSummary {
  terlewat: number;
  hariIni: number;
  tigaHari: number;
}

/** Counts for the three summary numbers: overdue, today, next three days. */
export function getDeadlineSummary(
  entries: Entry[],
  progress: ProgressMap,
  now: Date,
): DeadlineSummary {
  const summary: DeadlineSummary = { terlewat: 0, hariIni: 0, tigaHari: 0 };
  for (const entry of entries) {
    if (entry.jenis !== "tugas" || !entry.tenggat) continue;
    if (isSelesai(progress, entry.id)) continue;
    const days = isoToDayIndex(entry.tenggat) - jakartaDayIndex(now);
    if (days < 0) summary.terlewat += 1;
    else if (days === 0) summary.hariIni += 1;
    else if (days <= 3) summary.tigaHari += 1;
  }
  return summary;
}

/** Unfinished tasks sorted nearest first. */
export function getUpcoming(
  entries: Entry[],
  progress: ProgressMap,
  limit = 5,
): Entry[] {
  return entries
    .filter((entry) => entry.jenis === "tugas" && entry.tenggat && !isSelesai(progress, entry.id))
    .sort(sortByDeadlineAsc)
    .slice(0, limit);
}
