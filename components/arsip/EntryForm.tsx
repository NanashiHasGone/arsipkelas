"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { FileText, Upload } from "lucide-react";
import type { BerkasMode, Entry, EntryDraft, Jenis, Sumber } from "@/lib/types";
import { JENIS_LABEL, MAX_PERTEMUAN, SUMBER_LABEL, SUMBER_OPTIONS } from "@/lib/constants";
import { NEW_COURSE, createEntryDraft } from "@/lib/entry-draft";
import { detectSource } from "@/lib/source";
import {
  DEMO_MESSAGE,
  UPLOAD_ACCEPT,
  fileExtension,
  fileStore,
  formatFileSize,
  validatePickedFile,
} from "@/lib/filestore";
import { uid } from "@/lib/id";
import { findDuplicateUrl } from "@/lib/services/entry.service";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { cx } from "@/lib/cx";
import { Button } from "@/components/ui/Button";
import { Field, controlClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

export function EntryForm({
  open,
  onClose,
  initial,
  defaultCourseId,
}: {
  open: boolean;
  onClose: () => void;
  initial: Entry | null;
  defaultCourseId?: string;
}) {
  const { courses, entries, profil, addEntry, addEntryWithCourse, editEntry, setNama } = useArsip();
  const { showToast } = useToast();
  const [draft, setDraft] = useState<EntryDraft>(() =>
    createEntryDraft(initial, courses, defaultCourseId, profil.nama),
  );
  const [newCourseName, setNewCourseName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sumberTouched, setSumberTouched] = useState(Boolean(initial));
  const [duplicate, setDuplicate] = useState<Entry | null>(null);
  const [extraOpen, setExtraOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | undefined>();
  const [storeAvailable, setStoreAvailable] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setDraft(createEntryDraft(initial, courses, defaultCourseId, profil.nama));
      setNewCourseName("");
      setErrors({});
      setSumberTouched(Boolean(initial));
      setDuplicate(null);
      setExtraOpen(false);
      setPendingFile(null);
      setFileError(undefined);
      setStoreAvailable(fileStore.isAvailable());
      setDemoMode(initial?.berkas?.mode === "demo");
      setSaving(false);
      setProgress(0);
      setDragActive(false);
    }
    wasOpen.current = open;
  }, [open, initial, courses, defaultCourseId, profil.nama]);

  useEffect(() => {
    if (!open) return;
    const trimmed = draft.url.trim();
    if (!trimmed) {
      setDuplicate(null);
      return;
    }
    setDuplicate(findDuplicateUrl(entries, trimmed, initial?.id) ?? null);
  }, [draft.url, entries, initial?.id, open]);

  function patch(next: Partial<EntryDraft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function handleUrl(value: string) {
    setDraft((current) => ({
      ...current,
      url: value,
      sumber: current.berkas
        ? "berkas"
        : sumberTouched
          ? current.sumber
          : detectSource(value),
    }));
  }

  function pickFile(file: File | undefined | null) {
    if (!file) return;
    const available = fileStore.isAvailable();
    setStoreAvailable(available);
    const validation = validatePickedFile(file);
    if (!validation.ok) {
      setFileError(validation.error);
      showToast(validation.error ?? "File tidak didukung.", "error");
      return;
    }
    setFileError(undefined);
    setProgress(0);
    setPendingFile(file);
    setDraft((current) => ({
      ...current,
      sumber: "berkas",
      berkas: {
        id: uid("f"),
        nama: file.name,
        ukuran: file.size,
        tipe: (file.type || "").toLowerCase(),
        mode: available ? "lokal" : "demo",
      },
    }));
  }

  function removeFile() {
    setPendingFile(null);
    setFileError(undefined);
    setProgress(0);
    setDraft((current) => ({
      ...current,
      berkas: undefined,
      sumber: current.url.trim()
        ? sumberTouched
          ? current.sumber === "berkas"
            ? "lainnya"
            : current.sumber
          : detectSource(current.url)
        : "lainnya",
    }));
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    const files = event.dataTransfer.files;
    if (files.length > 1) {
      setFileError("Satu entri hanya boleh punya satu berkas.");
      return;
    }
    pickFile(files[0]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    let berkas = draft.berkas;
    let uploadedId: string | null = null;
    let uploadedMode: BerkasMode | null = null;

    if (pendingFile) {
      setSaving(true);
      setFileError(undefined);
      setProgress(35);
      // Small pause so the progress bar is perceivable for instant writes.
      await new Promise((resolve) => setTimeout(resolve, 220));
      const id = berkas?.id ?? uid("f");
      const stored = await fileStore.put(id, pendingFile);
      if (!stored.ok) {
        setSaving(false);
        setProgress(0);
        setFileError(stored.error ?? "File gagal disimpan.");
        showToast(stored.error ?? "File gagal disimpan.", "error");
        return;
      }
      setProgress(100);
      uploadedId = id;
      uploadedMode = stored.mode;
      setDemoMode(stored.mode === "demo");
      berkas = {
        id,
        nama: pendingFile.name,
        ukuran: pendingFile.size,
        tipe: (pendingFile.type || "").toLowerCase(),
        mode: stored.mode,
      };
      if (stored.warning) showToast(stored.warning, "info");
    }

    const nextDraft: EntryDraft = { ...draft, berkas };
    const discardNewBlob = () => {
      if (uploadedId && uploadedMode === "lokal") void fileStore.remove(uploadedId);
    };
    const isNewCourse = nextDraft.courseId === NEW_COURSE && !initial;

    if (isNewCourse) {
      const result = addEntryWithCourse(nextDraft, {
        nama: newCourseName,
        kode: "",
        dosen: "",
        label: "netral",
      });
      if (!result.ok) {
        discardNewBlob();
        const mapped = { ...(result.fieldErrors ?? {}) };
        if (mapped.nama) {
          mapped.courseId = mapped.nama;
          delete mapped.nama;
        }
        setErrors(mapped);
        setSaving(false);
        showToast(result.error, "error");
        return;
      }
      setNama(nextDraft.ditambahkanOleh);
      if (result.warning) showToast(result.warning, "info");
      showToast("Entri ditambahkan.", "success");
      setSaving(false);
      onClose();
      return;
    }

    const result = initial ? editEntry(initial.id, nextDraft) : addEntry(nextDraft);
    if (!result.ok) {
      discardNewBlob();
      setErrors(result.fieldErrors ?? {});
      setSaving(false);
      showToast(result.error, "error");
      return;
    }
    setErrors({});
    setNama(nextDraft.ditambahkanOleh);
    if (initial?.berkas?.mode === "lokal" && initial.berkas.id !== berkas?.id) {
      void fileStore.remove(initial.berkas.id);
    }
    if (result.warning) showToast(result.warning, "info");
    showToast(initial ? "Entri diperbarui." : "Entri ditambahkan.", "success");
    setSaving(false);
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? "Ubah entri" : "Tambah entri"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="form-entri" disabled={saving}>
            {saving ? "Menyimpan…" : "Simpan"}
          </Button>
        </>
      }
    >
      <form id="form-entri" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Jenis
          </span>
          <div role="group" aria-label="Jenis entri" className="grid grid-cols-2 gap-2">
            {(["materi", "tugas"] as Jenis[]).map((jenis) => (
              <button
                key={jenis}
                type="button"
                aria-pressed={draft.jenis === jenis}
                onClick={() => patch({ jenis })}
                className={cx(
                  "min-h-[40px] border text-sm transition-colors duration-150",
                  jenis === "materi"
                    ? draft.jenis === jenis
                      ? "border-[color:var(--yellow)] bg-[var(--yellow)] font-medium text-[var(--on-yellow)]"
                      : "border-[color:var(--yellow)] bg-[var(--yellow-soft)] text-ink hover:bg-[var(--yellow)] hover:text-[var(--on-yellow)]"
                    : draft.jenis === jenis
                      ? "border-[color:var(--blue)] bg-[var(--blue)] font-medium text-[var(--on-blue)]"
                      : "border-[color:var(--blue)] bg-[var(--blue-soft)] text-ink hover:bg-[var(--blue)] hover:text-[var(--on-blue)]",
                )}
              >
                {JENIS_LABEL[jenis]}
              </button>
            ))}
          </div>
        </div>

        <Field label="Judul" htmlFor="entri-judul" error={errors.judul}>
          <input
            id="entri-judul"
            value={draft.judul}
            onChange={(event) => patch({ judul: event.target.value })}
            placeholder="Misalnya: Slide pertemuan 3"
            aria-invalid={Boolean(errors.judul)}
            aria-describedby={errors.judul ? "entri-judul-error" : undefined}
            className={controlClass}
          />
        </Field>

        <Field
          label="Mata kuliah"
          htmlFor="entri-matkul"
          error={draft.courseId === NEW_COURSE ? undefined : errors.courseId}
        >
          <select
            id="entri-matkul"
            value={draft.courseId}
            onChange={(event) => patch({ courseId: event.target.value })}
            aria-invalid={Boolean(errors.courseId) && draft.courseId !== NEW_COURSE}
            aria-describedby={
              errors.courseId && draft.courseId !== NEW_COURSE
                ? "entri-matkul-error"
                : undefined
            }
            className={controlClass}
          >
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.nama}
              </option>
            ))}
            {!initial ? <option value={NEW_COURSE}>+ Mata kuliah baru</option> : null}
          </select>
        </Field>

        {draft.courseId === NEW_COURSE && !initial ? (
          <Field
            label="Nama mata kuliah baru"
            htmlFor="entri-matkul-baru"
            error={errors.courseId}
          >
            <input
              id="entri-matkul-baru"
              value={newCourseName}
              onChange={(event) => setNewCourseName(event.target.value)}
              placeholder="Misalnya: Jaringan Komputer"
              className={controlClass}
            />
          </Field>
        ) : null}

        <Field
          label="Tautan"
          htmlFor="entri-url"
          error={errors.url}
          hint={
            draft.jenis === "materi"
              ? "Wajib untuk materi bila tidak ada berkas."
              : "Opsional bila ada berkas atau isi tugas."
          }
        >
          <input
            id="entri-url"
            type="text"
            inputMode="url"
            autoComplete="url"
            value={draft.url}
            onChange={(event) => handleUrl(event.target.value)}
            placeholder="https://drive.google.com/..."
            aria-invalid={Boolean(errors.url)}
            aria-describedby={errors.url ? "entri-url-error" : "entri-url-hint"}
            className={controlClass}
          />
        </Field>

        {duplicate ? (
          <p role="status" className="border border-line bg-surface px-2 py-1.5 text-xs text-muted">
            Tautan ini juga dipakai oleh “{duplicate.judul}”.
          </p>
        ) : null}

        <div>
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Unggah file
          </span>

          {draft.berkas ? (
            <div className="space-y-2">
              <div className="flex items-start gap-2 border border-line bg-surface p-2">
                <FileText size={16} aria-hidden className="mt-0.5 shrink-0 text-muted" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{draft.berkas.nama}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {formatFileSize(draft.berkas.ukuran)} ·{" "}
                    {fileExtension(draft.berkas.nama).toUpperCase() || "FILE"} ·{" "}
                    {draft.berkas.mode === "demo" ? "DEMO" : "LOKAL"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[30px] border border-line bg-paper px-2 text-[11px] hover:border-ink"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="min-h-[30px] border border-line bg-paper px-2 text-[11px] text-danger hover:border-accent"
                  >
                    Hapus
                  </button>
                </div>
              </div>
              {saving ? (
                <div
                  role="progressbar"
                  aria-label="Menyimpan file"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="h-1.5 w-full overflow-hidden bg-line"
                >
                  <div
                    className="h-full bg-ink transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              ) : null}
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cx(
                "flex cursor-pointer flex-col items-center gap-1 border border-dashed px-3 py-4 text-center",
                dragActive ? "border-strong bg-surface" : "border-line hover:border-ink",
              )}
            >
              <Upload size={18} aria-hidden className="text-muted" />
              <p className="text-xs text-muted">Seret file ke sini, atau</p>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="min-h-[34px] border border-line bg-paper px-3 text-xs hover:border-ink"
              >
                Pilih file
              </button>
              <p className="text-[11px] leading-snug text-faint">
                PDF, DOC, PPT, XLS, CSV, TXT, ZIP, atau gambar. Maks 10 MB.
              </p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={UPLOAD_ACCEPT}
            aria-label="Pilih file"
            onChange={(event) => {
              pickFile(event.target.files?.[0]);
              event.target.value = "";
            }}
            className="sr-only"
          />

          <p className="mt-2 text-[11px] leading-snug text-muted">
            File tersimpan di perangkat ini saja. Untuk dibagikan ke teman sekelas, pakai tautan
            Drive.
          </p>

          {!storeAvailable || demoMode ? (
            <p
              role="status"
              className="mt-2 border border-line bg-surface px-2 py-1.5 text-xs text-muted"
            >
              {DEMO_MESSAGE}
            </p>
          ) : null}

          {fileError ? (
            <p role="alert" className="mt-2 text-xs text-danger">
              {fileError}
            </p>
          ) : null}
        </div>

        {draft.jenis === "tugas" ? (
          <>
            <div>
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Tenggat
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="entri-tanggal" className="sr-only">
                    Tanggal tenggat
                  </label>
                  <input
                    id="entri-tanggal"
                    type="date"
                    value={draft.tenggatTanggal}
                    onChange={(event) => patch({ tenggatTanggal: event.target.value })}
                    aria-invalid={Boolean(errors.tenggat)}
                    aria-describedby={errors.tenggat ? "entri-tenggat-error" : undefined}
                    className={controlClass}
                  />
                </div>
                <div>
                  <label htmlFor="entri-jam" className="sr-only">
                    Jam tenggat
                  </label>
                  <input
                    id="entri-jam"
                    type="time"
                    value={draft.tenggatJam}
                    onChange={(event) => patch({ tenggatJam: event.target.value })}
                    aria-invalid={Boolean(errors.tenggat)}
                    aria-describedby={errors.tenggat ? "entri-tenggat-error" : undefined}
                    className={controlClass}
                  />
                </div>
              </div>
              {errors.tenggat ? (
                <p id="entri-tenggat-error" role="alert" className="mt-1 text-xs text-accent">
                  {errors.tenggat}
                </p>
              ) : null}
            </div>

            <Field label="Isi tugas" htmlFor="entri-isi" error={errors.isiTeks}>
              <textarea
                id="entri-isi"
                rows={4}
                value={draft.isiTeks}
                onChange={(event) => patch({ isiTeks: event.target.value })}
                placeholder="Tulis instruksi atau soal tugas di sini."
                aria-invalid={Boolean(errors.isiTeks)}
                aria-describedby={errors.isiTeks ? "entri-isi-error" : undefined}
                className={controlClass}
              />
            </Field>
          </>
        ) : null}

        <details
          open={extraOpen}
          onToggle={(event) => setExtraOpen(event.currentTarget.open)}
          className="border-t border-line pt-3"
        >
          <summary className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Tambahan
          </summary>
          <div className="mt-3 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Pertemuan" htmlFor="entri-pertemuan" error={errors.pertemuan}>
                <select
                  id="entri-pertemuan"
                  value={draft.pertemuan}
                  onChange={(event) => patch({ pertemuan: event.target.value })}
                  aria-invalid={Boolean(errors.pertemuan)}
                  className={controlClass}
                >
                  {Array.from({ length: MAX_PERTEMUAN }, (_, index) => index + 1).map((number) => (
                    <option key={number} value={String(number)}>
                      Pertemuan {number}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Disampaikan lewat"
                htmlFor="entri-sumber"
                error={errors.sumber}
                hint={draft.berkas ? "Otomatis dari berkas." : "Terdeteksi dari tautan."}
              >
                <select
                  id="entri-sumber"
                  value={draft.berkas ? "berkas" : draft.sumber}
                  disabled={Boolean(draft.berkas)}
                  aria-invalid={Boolean(errors.sumber)}
                  aria-describedby={
                    errors.sumber ? "entri-sumber-error" : "entri-sumber-hint"
                  }
                  onChange={(event) => {
                    setSumberTouched(true);
                    patch({ sumber: event.target.value as Sumber });
                  }}
                  className={cx(controlClass, draft.berkas && "opacity-60")}
                >
                  {SUMBER_OPTIONS.map((sumber) => (
                    <option key={sumber} value={sumber}>
                      {SUMBER_LABEL[sumber]}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Catatan" htmlFor="entri-catatan" error={errors.catatan}>
              <textarea
                id="entri-catatan"
                rows={2}
                value={draft.catatan}
                onChange={(event) => patch({ catatan: event.target.value })}
                placeholder="Opsional."
                aria-invalid={Boolean(errors.catatan)}
                className={controlClass}
              />
            </Field>

            <Field label="Ditambahkan oleh" htmlFor="entri-oleh" error={errors.ditambahkanOleh}>
              <input
                id="entri-oleh"
                value={draft.ditambahkanOleh}
                onChange={(event) => patch({ ditambahkanOleh: event.target.value })}
                placeholder="Misalnya: Komti Kelas"
                aria-invalid={Boolean(errors.ditambahkanOleh)}
                className={controlClass}
              />
            </Field>
          </div>
        </details>
      </form>
    </Modal>
  );
}
