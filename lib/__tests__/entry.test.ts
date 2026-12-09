import { describe, expect, it } from "vitest";
import type { Course, EntryDraft } from "../types";
import { validateEntryDraft } from "../services/entry.service";

const courses: Course[] = [{ id: "c1", nama: "Jaringan Komputer", label: "netral" }];

function makeDraft(patch: Partial<EntryDraft> = {}): EntryDraft {
  return {
    judul: "Tugas jaringan",
    courseId: "c1",
    jenis: "tugas",
    pertemuan: "3",
    url: "",
    isiTeks: "Kerjakan latihan subnetting.",
    sumber: "lainnya",
    tenggatTanggal: "2026-12-10",
    tenggatJam: "23:59",
    catatan: "",
    ditambahkanOleh: "Komti",
    ...patch,
  };
}

describe("validateEntryDraft", () => {
  it("accepts a task with text only and a deadline", () => {
    const result = validateEntryDraft(makeDraft(), courses);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.url).toBeUndefined();
      expect(result.data.isiTeks).toBe("Kerjakan latihan subnetting.");
      expect(result.data.tenggat).toBeTruthy();
    }
  });

  it("accepts a task with a link only", () => {
    const result = validateEntryDraft(
      makeDraft({ url: "https://drive.google.com/file/1", isiTeks: "" }),
      courses,
    );
    expect(result.ok).toBe(true);
  });

  it("accepts a material with only a file", () => {
    const result = validateEntryDraft(
      makeDraft({
        jenis: "materi",
        url: "",
        isiTeks: "",
        berkas: {
          id: "f1",
          nama: "modul.pdf",
          ukuran: 1024,
          tipe: "application/pdf",
          mode: "lokal",
        },
      }),
      courses,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.sumber).toBe("berkas");
      expect(result.data.berkas?.id).toBe("f1");
      expect(result.data.url).toBeUndefined();
    }
  });

  it("accepts a task with only a file and a deadline", () => {
    const result = validateEntryDraft(
      makeDraft({
        url: "",
        isiTeks: "",
        berkas: {
          id: "f2",
          nama: "soal.docx",
          ukuran: 2048,
          tipe: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          mode: "demo",
        },
      }),
      courses,
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.sumber).toBe("berkas");
  });

  it("requires a link for materials", () => {
    const result = validateEntryDraft(
      makeDraft({ jenis: "materi", url: "", isiTeks: "Catatan" }),
      courses,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors?.url).toBeTruthy();
  });

  it("rejects WhatsApp links", () => {
    const result = validateEntryDraft(
      makeDraft({ url: "https://chat.whatsapp.com/abc", isiTeks: "" }),
      courses,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors?.url).toMatch(/WhatsApp/);
  });

  it("requires a link or task text", () => {
    const result = validateEntryDraft(makeDraft({ isiTeks: "" }), courses);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors?.isiTeks).toBeTruthy();
  });

  it("requires a deadline for tasks", () => {
    const result = validateEntryDraft(
      makeDraft({ tenggatTanggal: "", tenggatJam: "" }),
      courses,
    );
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors?.tenggat).toBeTruthy();
  });
});
