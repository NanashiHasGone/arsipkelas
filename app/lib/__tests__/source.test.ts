import { describe, expect, it } from "vitest";
import { detectSource } from "../source";

describe("detectSource", () => {
  it("detects Google Drive links", () => {
    expect(detectSource("https://drive.google.com/file/d/abc/view")).toBe("drive");
    expect(detectSource("https://docs.google.com/document/d/abc")).toBe("drive");
  });

  it("detects e-learning links from common hostnames", () => {
    expect(detectSource("https://elearning.example.ac.id/course/1")).toBe("elearning");
    expect(detectSource("https://lms.example.com/tugas")).toBe("elearning");
    expect(detectSource("https://moodle.example.com/mod/quiz")).toBe("elearning");
  });

  it("detects WhatsApp links", () => {
    expect(detectSource("https://wa.me/6281234567890")).toBe("whatsapp");
    expect(detectSource("https://chat.whatsapp.com/GrupKelas")).toBe("whatsapp");
  });

  it("falls back to lainnya for other or invalid links", () => {
    expect(detectSource("https://example.com/file.pdf")).toBe("lainnya");
    expect(detectSource("")).toBe("lainnya");
    expect(detectSource("bukan url sama sekali")).toBe("lainnya");
  });
});
