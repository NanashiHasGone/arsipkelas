import type { CSSProperties } from "react";

export const COURSE_TONES = ["red", "yellow", "blue", "green", "purple"] as const;
export type CourseTone = (typeof COURSE_TONES)[number];

export const COURSE_TONE_LABEL: Record<CourseTone, string> = {
  red: "Merah",
  yellow: "Kuning",
  blue: "Biru",
  green: "Hijau",
  purple: "Ungu",
};

/** Light-theme reference colours used by the stripe colour picker. */
export const COURSE_SWATCHES: Array<{ tone: CourseTone; hex: string }> = [
  { tone: "red", hex: "#d52d29" },
  { tone: "yellow", hex: "#ffc93c" },
  { tone: "blue", hex: "#2f5bff" },
  { tone: "green", hex: "#19a974" },
  { tone: "purple", hex: "#7c4dff" },
];

/** Legacy labels already present in older exports keep a stable meaning. */
const LABEL_TONE: Record<string, CourseTone> = {
  sage: "green",
  clay: "red",
  sand: "yellow",
  sky: "blue",
  plum: "purple",
  red: "red",
  yellow: "yellow",
  blue: "blue",
  green: "green",
  purple: "purple",
};

export function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value.trim());
}

/**
 * Fold any stored label (legacy name, tone key, hex colour, or custom text)
 * into a value the course form and stripe can understand.
 */
export function normalizeCourseLabel(value: string | undefined): string {
  const raw = (value ?? "").trim().toLowerCase();
  if (isHexColor(raw)) return raw;
  if (LABEL_TONE[raw]) return LABEL_TONE[raw];
  return "netral";
}

/**
 * Pick a visual tone for a course. The existing `label` field is reused when it
 * matches the palette; anything else is hashed so the colour stays stable.
 */
export function courseTone(course: { id: string; nama: string; label?: string }): CourseTone {
  const label = normalizeCourseLabel(course.label);
  if (label !== "netral" && !isHexColor(label)) return label as CourseTone;
  const seed = `${course.id}:${course.nama}`;
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return COURSE_TONES[hash % COURSE_TONES.length];
}

/**
 * Custom hex colours override the tone variables on the wrapping element.
 * Palette choices keep using the tone classes so dark mode stays in sync.
 */
export function courseAccentStyle(
  course: { label?: string } | undefined,
): CSSProperties | undefined {
  if (!course) return undefined;
  const label = (course.label ?? "").trim().toLowerCase();
  if (!isHexColor(label)) return undefined;
  return {
    "--tone": label,
    "--tone-soft": `color-mix(in srgb, ${label} 14%, var(--paper))`,
  } as CSSProperties;
}
