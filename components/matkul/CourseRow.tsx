"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Course } from "@/lib/types";
import { courseTone, courseAccentStyle } from "@/lib/course-color";
import { useRole } from "@/hooks/useRole";
import { canEdit } from "@/lib/permissions";
import { RowMenu } from "@/components/ui/RowMenu";

export function CourseRow({
  course,
  materiCount,
  tugasCount,
  onEdit,
  onDelete,
}: {
  course: Course;
  materiCount: number;
  tugasCount: number;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}) {
  const { peran } = useRole();
  const manager = canEdit(peran);
  const tone = courseTone(course);

  return (
    <div
      className={`tone-${tone} group flex items-center gap-2 border-b border-line py-3 transition-colors duration-150 hover:bg-[var(--tone-soft)]`}
      style={courseAccentStyle(course)}
    >
      <span aria-hidden="true" className="h-7 w-1.5 shrink-0 bg-[var(--tone)]" />
      <Link href={`/matkul/detail?id=${course.id}`} className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{course.nama}</span>
        <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          {materiCount} materi · {tugasCount} tugas
        </span>
      </Link>
      <ChevronRight
        size={14}
        aria-hidden
        className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-1"
      />
      {manager ? (
        <RowMenu
          label={`Aksi untuk ${course.nama}`}
          items={[
            { label: "Ubah", onSelect: () => onEdit(course) },
            { label: "Hapus", onSelect: () => onDelete(course), danger: true },
          ]}
        />
      ) : null}
    </div>
  );
}
