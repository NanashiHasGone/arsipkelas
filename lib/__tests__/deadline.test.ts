import { describe, expect, it } from "vitest";
import type { Entry, ProgressMap } from "../types";
import {
  getCountdown,
  getDeadlineStatus,
  getDeadlineSummary,
  getUpcoming,
  groupDeadlines,
} from "../deadline";

const NOW = new Date("2026-12-09T03:00:00.000Z"); // 09 Dec 2026, 10:00 WIB

function makeEntry(id: string, tenggat?: string): Entry {
  return {
    id,
    courseId: "c1",
    judul: `Tugas ${id}`,
    jenis: "tugas",
    pertemuan: 1,
    url: "https://example.com",
    sumber: "lainnya",
    tenggat,
    ditambahkanOleh: "Komti",
    dibuatPada: "2026-12-01T03:00:00.000Z",
    diubahPada: "2026-12-01T03:00:00.000Z",
    tautanBermasalah: false,
  };
}

function wib(date: string, time: string): string {
  return `${date}T${time}:00+07:00`;
}

describe("getDeadlineStatus", () => {
  it("labels every deadline state in Jakarta time", () => {
    expect(getDeadlineStatus(wib("2026-12-08", "23:59"), NOW).code).toBe("TERLEWAT");
    expect(getDeadlineStatus(wib("2026-12-09", "23:59"), NOW).code).toBe("HARI INI");
    expect(getDeadlineStatus(wib("2026-12-10", "23:59"), NOW).code).toBe("H-1");
    expect(getDeadlineStatus(wib("2026-12-11", "23:59"), NOW).code).toBe("H-3");
    expect(getDeadlineStatus(wib("2026-12-12", "23:59"), NOW).code).toBe("H-3");
    expect(getDeadlineStatus(wib("2026-12-13", "23:59"), NOW).code).toBe("AMAN");
  });
});

describe("getCountdown", () => {
  it("counts hours for today and days for later", () => {
    expect(getCountdown(wib("2026-12-09", "15:00"), NOW)).toBe("5 jam lagi");
    expect(getCountdown(wib("2026-12-11", "10:00"), NOW)).toBe("2 hari lagi");
    expect(getCountdown(wib("2026-12-07", "10:00"), NOW)).toBe("Terlewat 2 hari");
  });
});

describe("groupDeadlines", () => {
  it("sorts tasks into buckets nearest first", () => {
    const entries = [
      makeEntry("later", wib("2026-12-19", "10:00")),
      makeEntry("overdue", wib("2026-12-07", "10:00")),
      makeEntry("today", wib("2026-12-09", "23:00")),
      makeEntry("tomorrow", wib("2026-12-10", "09:00")),
      makeEntry("week", wib("2026-12-12", "09:00")),
    ];
    const buckets = groupDeadlines(entries, {}, NOW);

    expect(buckets.terlewat.map((entry) => entry.id)).toEqual(["overdue"]);
    expect(buckets.hariIni.map((entry) => entry.id)).toEqual(["today"]);
    expect(buckets.mingguIni.map((entry) => entry.id)).toEqual(["tomorrow", "week"]);
    expect(buckets.nanti.map((entry) => entry.id)).toEqual(["later"]);
    expect(buckets.selesai).toEqual([]);
  });

  it("never counts finished tasks as overdue", () => {
    const progress: ProgressMap = { overdue: "selesai" };
    const buckets = groupDeadlines([makeEntry("overdue", wib("2026-12-01", "10:00"))], progress, NOW);
    expect(buckets.terlewat).toHaveLength(0);
    expect(buckets.selesai).toHaveLength(1);
  });
});

describe("getUpcoming", () => {
  it("returns unfinished tasks sorted by nearest deadline", () => {
    const entries = [
      makeEntry("c", wib("2026-12-20", "10:00")),
      makeEntry("a", wib("2026-12-10", "10:00")),
      makeEntry("b", wib("2026-12-12", "10:00")),
      makeEntry("done", wib("2026-12-09", "10:00")),
    ];
    const upcoming = getUpcoming(entries, { done: "selesai" }, 3);
    expect(upcoming.map((entry) => entry.id)).toEqual(["a", "b", "c"]);
  });
});

describe("getDeadlineSummary", () => {
  it("separates overdue, today, and the next three days", () => {
    const entries = [
      makeEntry("overdue", wib("2026-12-08", "10:00")),
      makeEntry("today", wib("2026-12-09", "23:00")),
      makeEntry("d1", wib("2026-12-10", "10:00")),
      makeEntry("d3", wib("2026-12-12", "10:00")),
      makeEntry("d5", wib("2026-12-14", "10:00")),
      makeEntry("done", wib("2026-12-08", "10:00")),
    ];
    const summary = getDeadlineSummary(entries, { done: "selesai" }, NOW);
    expect(summary).toEqual({ terlewat: 1, hariIni: 1, tigaHari: 2 });
  });
});
