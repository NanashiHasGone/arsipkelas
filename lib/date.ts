const JAKARTA_TZ = "Asia/Jakarta";

export function jakartaParts(date: Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const map: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) {
    map[part.type] = part.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: map.hour === "24" ? 0 : Number(map.hour),
    minute: Number(map.minute),
  };
}

/** Day number in Jakarta time, used to compare calendar days safely. */
export function jakartaDayIndex(date: Date): number {
  const { year, month, day } = jakartaParts(date);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

export function jakartaDateKey(date: Date): string {
  const { year, month, day } = jakartaParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function isoToDayIndex(iso: string): number {
  return jakartaDayIndex(new Date(iso));
}

/** Combine a date and time typed in Jakarta wall-clock into an ISO string. */
export function isoFromDraft(dateStr: string, timeStr: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const parsed = new Date(`${dateStr}T${timeStr}:00+07:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export function draftDate(iso: string): string {
  return jakartaDateKey(new Date(iso));
}

export function draftTime(iso: string): string {
  const { hour, minute } = jakartaParts(new Date(iso));
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

const fmtTanggalJam = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: JAKARTA_TZ,
});

export function formatTanggalJam(iso: string): string {
  return fmtTanggalJam.format(new Date(iso));
}
