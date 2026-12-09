"use client";

import Link from "next/link";
import type { Course, Entry, StatusPengerjaan } from "@/lib/types";
import { courseTone, courseAccentStyle } from "@/lib/course-color";
import { DeadlineBadge } from "@/components/arsip/DeadlineBadge";
import { ProgressSegmented } from "./ProgressSegmented";

export function DeadlineRow({
  entry,
  course,
  status,
  index,
}: {
  entry: Entry;
  course?: Course;
  status: StatusPengerjaan;
  index: number;
}) {
  const tone = course ? courseTone(course) : "neutral";

  return (
    <article
      className={`tone-${tone} flex flex-col gap-2 border-b border-line py-3 transition-colors duration-150 hover:bg-[var(--tone-soft)] sm:flex-row sm:items-center sm:gap-4`}
      style={courseAccentStyle(course)}
    >
      <span aria-hidden="true" className="hidden w-6 shrink-0 font-mono text-[11px] text-muted sm:block">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="flex min-w-0 flex-1 items-start gap-2">
        <span aria-hidden="true" className="mt-1 h-3 w-1 shrink-0 bg-[var(--tone)]" />
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug">{entry.judul}</p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            <Link
              href={course ? `/matkul/detail?id=${course.id}` : "/matkul"}
              className="hover:text-ink"
            >
              {course?.nama ?? "Mata kuliah"}
            </Link>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
        {entry.tenggat ? <DeadlineBadge tenggat={entry.tenggat} /> : null}
        <ProgressSegmented entryId={entry.id} value={status} />
      </div>
    </article>
  );
}
