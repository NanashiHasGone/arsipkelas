import { describe, expect, it } from "vitest";
import type { Course, Entry } from "../types";
import { NEW_COURSE, createEntryDraft } from "../entry-draft";

const courses: Course[] = [{ id: "c1", nama: "Basis Data", label: "blue" }];

const tugasBerberkas: Entry = {
  id: "e1",
  courseId: "c1",
  judul: "Tugas basis data",
  jenis: "tugas",
  pertemuan: 3,
  berkas: {
    id: "f1",
    nama: "tugas.pdf",
    ukuran: 2048,
    tipe: "application/pdf",
    mode: "lokal",
  },
  sumber: "berkas",
  tenggat: "2026-03-10T02:30:00.000Z",
  catatan: "Kumpulkan lewat e-learning.",
  ditambahkanOleh: "Komti Kelas",
  dibuatPada: "2026-03-01T00:00:00.000Z",
  diubahPada: "2026-03-01T00:00:00.000Z",
  tautanBermasalah: false,
};

describe("createEntryDraft", () => {
  it("keeps the attachment and deadline when editing a file-only tugas", () => {
    const draft = createEntryDraft(tugasBerberkas, courses, undefined, "Sari");

    expect(draft.berkas).toEqual(tugasBerberkas.berkas);
    expect(draft.berkas).not.toBe(tugasBerberkas.berkas);
    expect(draft.jenis).toBe("tugas");
    expect(draft.url).toBe("");
    expect(draft.isiTeks).toBe("");
    expect(draft.sumber).toBe("berkas");
    expect(draft.tenggatTanggal).toBe("2026-03-10");
    expect(draft.tenggatJam).toBe("09:30");
  });

  it("starts a new materi draft without an attachment", () => {
    const draft = createEntryDraft(null, courses, undefined, "Sari");

    expect(draft.jenis).toBe("materi");
    expect(draft.courseId).toBe("c1");
    expect(draft.berkas).toBeUndefined();
    expect(draft.ditambahkanOleh).toBe("Sari");
  });

  it("prefers the requested course and falls back to the new-course sentinel", () => {
    expect(createEntryDraft(null, courses, "c9", "").courseId).toBe("c9");
    expect(createEntryDraft(null, [], undefined, "").courseId).toBe(NEW_COURSE);
  });
});
