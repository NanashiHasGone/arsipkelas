import { describe, expect, it } from "vitest";
import type { Course, Entry, ProgressMap } from "../types";
import {
  EMPTY_FILTER,
  countActiveFilters,
  entryMatches,
  filterEntries,
} from "../search";

const courses: Course[] = [
  { id: "c1", nama: "Jaringan Komputer", kode: "JARKOM", label: "sage" },
  { id: "c2", nama: "Basis Data", kode: "BASDAT", label: "clay" },
];

const entries: Entry[] = [
  {
    id: "e1",
    courseId: "c1",
    judul: "Modul Subnetting",
    jenis: "materi",
    pertemuan: 1,
    url: "https://drive.google.com/file/1",
    sumber: "drive",
    catatan: "Ringkasan bab dua",
    ditambahkanOleh: "Komti",
    dibuatPada: "2026-12-01T03:00:00.000Z",
    diubahPada: "2026-12-01T03:00:00.000Z",
    tautanBermasalah: false,
  },
  {
    id: "e2",
    courseId: "c1",
    judul: "Laporan Praktikum",
    jenis: "tugas",
    pertemuan: 3,
    url: "https://drive.google.com/file/2",
    sumber: "drive",
    tenggat: "2026-12-10T16:59:00.000Z",
    ditambahkanOleh: "Komti",
    dibuatPada: "2026-12-02T03:00:00.000Z",
    diubahPada: "2026-12-02T03:00:00.000Z",
    tautanBermasalah: false,
  },
  {
    id: "e3",
    courseId: "c2",
    judul: "Latihan SQL",
    jenis: "tugas",
    pertemuan: 2,
    url: "https://elearning.example.ac.id/quiz",
    sumber: "elearning",
    tenggat: "2026-12-12T16:59:00.000Z",
    ditambahkanOleh: "Dosen",
    dibuatPada: "2026-12-03T03:00:00.000Z",
    diubahPada: "2026-12-03T03:00:00.000Z",
    tautanBermasalah: false,
  },
  {
    id: "e4",
    courseId: "c2",
    judul: "Catatan Normalisasi",
    jenis: "materi",
    pertemuan: 2,
    url: "https://chat.whatsapp.com/abc",
    sumber: "whatsapp",
    ditambahkanOleh: "Sekretaris",
    dibuatPada: "2026-12-04T03:00:00.000Z",
    diubahPada: "2026-12-04T03:00:00.000Z",
    tautanBermasalah: true,
  },
];

const progress: ProgressMap = { e2: "selesai" };

describe("entryMatches", () => {
  it("matches title, course name, meeting, and notes case-insensitively", () => {
    expect(entryMatches(entries[0], courses[0], "subnet")).toBe(true);
    expect(entryMatches(entries[0], courses[0], "jaringan")).toBe(true);
    expect(entryMatches(entries[1], courses[0], "pertemuan ke-3")).toBe(true);
    expect(entryMatches(entries[0], courses[1], "ringkasan BAB")).toBe(true);
    expect(entryMatches(entries[2], courses[1], "subnet")).toBe(false);
  });

  it("requires every token to match", () => {
    expect(entryMatches(entries[0], courses[0], "modul subnetting")).toBe(true);
    expect(entryMatches(entries[0], courses[0], "modul sql")).toBe(false);
  });
});

describe("filterEntries", () => {
  it("combines search with filters", () => {
    const result = filterEntries(entries, courses, progress, {
      ...EMPTY_FILTER,
      q: "jaringan",
      jenis: "tugas",
      sumber: "drive",
    });
    expect(result.map((entry) => entry.id)).toEqual(["e2"]);
  });

  it("filters by task status without including materials", () => {
    const done = filterEntries(entries, courses, progress, { ...EMPTY_FILTER, status: "selesai" });
    expect(done.map((entry) => entry.id)).toEqual(["e2"]);

    const todo = filterEntries(entries, courses, progress, { ...EMPTY_FILTER, status: "belum" });
    expect(todo.map((entry) => entry.id)).toEqual(["e3"]);
  });

  it("filters problem links and sorts A-Z", () => {
    const broken = filterEntries(entries, courses, progress, {
      ...EMPTY_FILTER,
      bermasalah: true,
    });
    expect(broken.map((entry) => entry.id)).toEqual(["e4"]);

    const az = filterEntries(entries, courses, progress, { ...EMPTY_FILTER, sort: "az" });
    expect(az.map((entry) => entry.judul)).toEqual([
      "Catatan Normalisasi",
      "Laporan Praktikum",
      "Latihan SQL",
      "Modul Subnetting",
    ]);
  });
});

describe("countActiveFilters", () => {
  it("counts each active filter once", () => {
    expect(countActiveFilters(EMPTY_FILTER)).toBe(0);
    expect(
      countActiveFilters({
        ...EMPTY_FILTER,
        q: "sql",
        courseId: "c2",
        jenis: "tugas",
        bermasalah: true,
      }),
    ).toBe(4);
  });
});
