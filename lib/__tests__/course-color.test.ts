import { describe, expect, it } from "vitest";
import {
  COURSE_TONES,
  courseTone,
  isHexColor,
  normalizeCourseLabel,
} from "../course-color";

describe("course colours", () => {
  it("folds legacy labels, palette keys, and hex colours", () => {
    expect(normalizeCourseLabel("sage")).toBe("green");
    expect(normalizeCourseLabel("BLUE")).toBe("blue");
    expect(normalizeCourseLabel("#AABBCC")).toBe("#aabbcc");
    expect(normalizeCourseLabel("netral")).toBe("netral");
    expect(normalizeCourseLabel(undefined)).toBe("netral");
    expect(normalizeCourseLabel("tidak dikenal")).toBe("netral");
  });

  it("derives a stable palette tone for automatic courses", () => {
    const course = { id: "c_basdat", nama: "Basis Data" };
    const first = courseTone(course);
    expect(first).toBe(courseTone({ ...course }));
    expect(COURSE_TONES).toContain(first);
  });

  it("uses a pinned palette tone even when the name changes", () => {
    expect(courseTone({ id: "c1", nama: "Lama", label: "purple" })).toBe("purple");
    expect(courseTone({ id: "c1", nama: "Baru", label: "clay" })).toBe("red");
  });

  it("recognises six-digit hex colours only", () => {
    expect(isHexColor("#2f5bff")).toBe(true);
    expect(isHexColor("2f5bff")).toBe(false);
    expect(isHexColor("#fff")).toBe(false);
  });
});
