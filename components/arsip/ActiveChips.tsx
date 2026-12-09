"use client";

import type { Course, FilterArsip } from "@/lib/types";
import { SUMBER_LABEL, STATUS_LABEL } from "@/lib/constants";
import { Chip } from "@/components/ui/Chip";

interface ActiveChip {
  key: string;
  label: string;
  clear: () => void;
}

export function ActiveChips({
  filter,
  courses,
  onChange,
  onReset,
}: {
  filter: FilterArsip;
  courses: Course[];
  onChange: (patch: Partial<FilterArsip>) => void;
  onReset: () => void;
}) {
  const chips: ActiveChip[] = [];

  if (filter.q.trim()) {
    chips.push({
      key: "q",
      label: `"${filter.q.trim()}"`,
      clear: () => onChange({ q: "" }),
    });
  }
  if (filter.courseId) {
    const course = courses.find((item) => item.id === filter.courseId);
    chips.push({
      key: "courseId",
      label: course ? course.nama : "Mata kuliah",
      clear: () => onChange({ courseId: "" }),
    });
  }
  if (filter.jenis) {
    chips.push({
      key: "jenis",
      label: filter.jenis === "materi" ? "Materi" : "Tugas",
      clear: () => onChange({ jenis: "" }),
    });
  }
  if (filter.pertemuan) {
    chips.push({
      key: "pertemuan",
      label: `Pertemuan ${filter.pertemuan}`,
      clear: () => onChange({ pertemuan: "" }),
    });
  }
  if (filter.sumber) {
    chips.push({
      key: "sumber",
      label: SUMBER_LABEL[filter.sumber],
      clear: () => onChange({ sumber: "" }),
    });
  }
  if (filter.status) {
    chips.push({
      key: "status",
      label: STATUS_LABEL[filter.status],
      clear: () => onChange({ status: "" }),
    });
  }
  if (filter.bermasalah) {
    chips.push({
      key: "bermasalah",
      label: "Tautan bermasalah",
      clear: () => onChange({ bermasalah: false }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter aktif">
      {chips.map((chip) => (
        <Chip key={chip.key} onRemove={chip.clear} removeLabel={`Hapus filter ${chip.label}`}>
          {chip.label}
        </Chip>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="min-h-[28px] px-1.5 text-xs text-muted underline underline-offset-2 hover:text-ink"
      >
        Reset
      </button>
    </div>
  );
}
