"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { Course, FilterArsip, SortArsip } from "@/lib/types";
import { MAX_PERTEMUAN, SUMBER_LABEL, SUMBER_OPTIONS } from "@/lib/constants";
import { cx } from "@/lib/cx";
import { SearchBar } from "./SearchBar";

const selectClass =
  "min-h-[42px] w-full border border-line bg-paper px-2 text-sm text-ink focus:border-ink";

export function FilterBar({
  filter,
  courses,
  activeCount,
  onChange,
  onReset,
}: {
  filter: FilterArsip;
  courses: Course[];
  activeCount: number;
  onChange: (patch: Partial<FilterArsip>) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const advancedCount =
    (filter.pertemuan ? 1 : 0) +
    (filter.sumber ? 1 : 0) +
    (filter.status ? 1 : 0) +
    (filter.bermasalah ? 1 : 0);

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1">
          <SearchBar value={filter.q} onChange={(q) => onChange({ q })} />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <select
            aria-label="Filter mata kuliah"
            value={filter.courseId}
            onChange={(event) => onChange({ courseId: event.target.value })}
            className={cx(selectClass, "sm:w-[11rem]")}
          >
            <option value="">Mata kuliah</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.nama}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter jenis"
            value={filter.jenis}
            onChange={(event) => onChange({ jenis: event.target.value as FilterArsip["jenis"] })}
            className={cx(selectClass, "sm:w-[7.5rem]")}
          >
            <option value="">Jenis</option>
            <option value="materi">Materi</option>
            <option value="tugas">Tugas</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-line px-3 text-sm text-ink hover:border-ink"
        >
          <SlidersHorizontal size={14} aria-hidden />
          Filter lain
          {advancedCount > 0 ? (
            <span className="ml-0.5 grid h-4 min-w-4 place-items-center bg-ink px-1 font-mono text-[10px] text-paper">
              {advancedCount}
            </span>
          ) : null}
        </button>
      </div>

      {open ? (
        <div className="grid gap-2 border border-line bg-surface p-3 sm:grid-cols-4">
          <select
            aria-label="Filter pertemuan"
            value={filter.pertemuan}
            onChange={(event) => onChange({ pertemuan: event.target.value })}
            className={selectClass}
          >
            <option value="">Semua pertemuan</option>
            {Array.from({ length: MAX_PERTEMUAN }, (_, index) => index + 1).map((number) => (
              <option key={number} value={String(number)}>
                Pertemuan {number}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter sumber"
            value={filter.sumber}
            onChange={(event) => onChange({ sumber: event.target.value as FilterArsip["sumber"] })}
            className={selectClass}
          >
            <option value="">Semua sumber</option>
            {SUMBER_OPTIONS.map((sumber) => (
              <option key={sumber} value={sumber}>
                {SUMBER_LABEL[sumber]}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter status tugas"
            value={filter.status}
            onChange={(event) => onChange({ status: event.target.value as FilterArsip["status"] })}
            className={selectClass}
          >
            <option value="">Semua status</option>
            <option value="belum">Belum</option>
            <option value="selesai">Sudah</option>
          </select>
          <select
            aria-label="Urutan"
            value={filter.sort}
            onChange={(event) => onChange({ sort: event.target.value as SortArsip })}
            className={selectClass}
          >
            <option value="terbaru">Terbaru</option>
            <option value="az">Judul A–Z</option>
            <option value="tenggat">Tenggat terdekat</option>
          </select>

          <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={filter.bermasalah}
              onChange={(event) => onChange({ bermasalah: event.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Hanya tautan bermasalah
          </label>

          <div className="flex items-center justify-end sm:col-span-2">
            <button
              type="button"
              onClick={onReset}
              disabled={activeCount === 0}
              className="min-h-[38px] border border-line bg-paper px-3 text-xs text-ink hover:border-ink disabled:opacity-40"
            >
              Reset filter
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
