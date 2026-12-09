"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import type { Course, CourseDraft } from "@/lib/types";
import {
  COURSE_SWATCHES,
  COURSE_TONE_LABEL,
  isHexColor,
  normalizeCourseLabel,
} from "@/lib/course-color";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { cx } from "@/lib/cx";
import { Button } from "@/components/ui/Button";
import { Field, controlClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

const FALLBACK_HEX = "#2f5bff";

function makeDraft(initial: Course | null): CourseDraft {
  return {
    nama: initial?.nama ?? "",
    kode: initial?.kode ?? "",
    dosen: initial?.dosen ?? "",
    label: initial ? normalizeCourseLabel(initial.label) : "netral",
  };
}

export function CourseForm({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial: Course | null;
}) {
  const { addCourse, editCourse } = useArsip();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<CourseDraft>(() => makeDraft(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setDraft(makeDraft(initial));
      setErrors({});
    }
    wasOpen.current = open;
  }, [open, initial]);

  function patch(next: Partial<CourseDraft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = initial ? editCourse(initial.id, draft) : addCourse(draft);
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {});
      showToast(result.error, "error");
      return;
    }
    showToast(initial ? "Mata kuliah diperbarui." : "Mata kuliah ditambahkan.", "success");
    onClose();
  }

  const custom = isHexColor(draft.label);
  const colorValue = custom
    ? draft.label
    : (COURSE_SWATCHES.find((item) => item.tone === draft.label)?.hex ?? FALLBACK_HEX);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Ubah mata kuliah" : "Tambah mata kuliah"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="form-matkul">
            Simpan
          </Button>
        </>
      }
    >
      <form id="form-matkul" onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nama mata kuliah" htmlFor="matkul-nama" error={errors.nama}>
          <input
            id="matkul-nama"
            value={draft.nama}
            onChange={(event) => patch({ nama: event.target.value })}
            placeholder="Misalnya: Jaringan Komputer"
            aria-invalid={Boolean(errors.nama)}
            aria-describedby={errors.nama ? "matkul-nama-error" : undefined}
            className={controlClass}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kode" htmlFor="matkul-kode" error={errors.kode}>
            <input
              id="matkul-kode"
              value={draft.kode}
              onChange={(event) => patch({ kode: event.target.value })}
              placeholder="PTT3202"
              className={controlClass}
            />
          </Field>
          <Field label="Dosen" htmlFor="matkul-dosen" error={errors.dosen}>
            <input
              id="matkul-dosen"
              value={draft.dosen}
              onChange={(event) => patch({ dosen: event.target.value })}
              placeholder="Nama dosen"
              className={controlClass}
            />
          </Field>
        </div>

        <Field
          label="Warna stripe"
          htmlFor="matkul-warna"
          hint="Warna ini menjadi garis penanda mata kuliah di daftar arsip dan beranda."
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => patch({ label: "netral" })}
              aria-pressed={draft.label === "netral"}
              className={cx(
                "inline-flex min-h-[36px] items-center border px-3 text-xs",
                draft.label === "netral"
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper hover:border-ink",
              )}
            >
              Otomatis
            </button>

            {COURSE_SWATCHES.map((swatch) => {
              const selected = draft.label === swatch.tone;
              return (
                <button
                  key={swatch.tone}
                  type="button"
                  onClick={() => patch({ label: swatch.tone })}
                  aria-pressed={selected}
                  aria-label={`Warna ${COURSE_TONE_LABEL[swatch.tone]}`}
                  className={cx(
                    "grid h-9 w-9 place-items-center rounded-full border-2 transition-transform duration-150 hover:scale-110",
                    selected
                      ? "border-ink ring-2 ring-[color:var(--ink)] ring-offset-2 ring-offset-[color:var(--paper)]"
                      : "border-line",
                  )}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {selected ? (
                    <Check
                      size={15}
                      aria-hidden
                      className={
                        swatch.tone === "yellow" || swatch.tone === "green"
                          ? "text-ink"
                          : "text-white"
                      }
                    />
                  ) : null}
                </button>
              );
            })}

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 border border-line bg-paper px-2 text-xs hover:border-ink">
              <input
                id="matkul-warna"
                type="color"
                value={colorValue}
                onChange={(event) => patch({ label: event.target.value })}
                aria-label="Pilih warna khusus"
                className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
              />
              Warna lain
            </label>

            {custom ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                <span
                  aria-hidden
                  className="h-3 w-3 rounded-full border border-line"
                  style={{ backgroundColor: draft.label }}
                />
                {draft.label}
              </span>
            ) : null}
          </div>
        </Field>
      </form>
    </Modal>
  );
}
