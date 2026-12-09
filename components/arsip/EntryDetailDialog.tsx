"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, FileText, Link2, Pencil, Trash2 } from "lucide-react";
import type { Course, Entry } from "@/lib/types";
import { JENIS_LABEL, STATUS_LABEL, SUMBER_LABEL } from "@/lib/constants";
import { formatTanggalJam } from "@/lib/date";
import { courseTone, courseAccentStyle } from "@/lib/course-color";
import {
  DEMO_FILE_MESSAGE,
  MISSING_FILE_MESSAGE,
  createPreviewUrl,
  downloadBerkas,
} from "@/lib/file-actions";
import { fileExtension, fileStore, formatFileSize, previewKind } from "@/lib/filestore";
import { canEdit } from "@/lib/permissions";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export function EntryDetailDialog({
  entry,
  course,
  open,
  onClose,
  onEdit,
  onDelete,
}: {
  entry: Entry | null;
  course?: Course;
  open: boolean;
  onClose: () => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
}) {
  const { peran } = useRole();
  const { progress, setProblem } = useArsip();
  const { showToast } = useToast();
  const manager = canEdit(peran);
  const [preview, setPreview] = useState<{ url: string; kind: "pdf" | "image" } | null>(null);
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const [fileBusy, setFileBusy] = useState(false);

  useEffect(() => {
    setPreview(null);
    setFileMessage(null);
    setFileBusy(false);
  }, [entry?.id, open]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  useEffect(() => {
    if (!open || !entry?.berkas) return;
    if (entry.berkas.mode === "demo") {
      setFileMessage(DEMO_FILE_MESSAGE);
      return;
    }
    let cancelled = false;
    void fileStore.get(entry.berkas.id).then((record) => {
      if (!cancelled && !record) setFileMessage(MISSING_FILE_MESSAGE);
    });
    return () => {
      cancelled = true;
    };
  }, [open, entry?.id, entry?.berkas]);

  if (!entry) return null;
  const status = progress[entry.id] ?? "belum";
  const berkas = entry.berkas;
  const tone = course ? courseTone(course) : "neutral";
  const canPreview = berkas ? previewKind(berkas.tipe, berkas.nama) !== null : false;

  async function copyLink() {
    if (!entry?.url) return;
    try {
      await navigator.clipboard.writeText(entry.url);
      showToast("Tautan disalin.", "success");
    } catch {
      showToast("Gagal menyalin tautan.", "error");
    }
  }

  async function handleDownload() {
    if (!berkas) return;
    setFileBusy(true);
    setFileMessage(null);
    const result = await downloadBerkas(berkas);
    setFileBusy(false);
    if (!result.ok) {
      setFileMessage(result.error ?? "Berkas gagal diunduh.");
      return;
    }
    showToast("Berkas diunduh.", "success");
  }

  async function handlePreview() {
    if (!berkas) return;
    setFileBusy(true);
    setFileMessage(null);
    const result = await createPreviewUrl(berkas);
    setFileBusy(false);
    if (!result.ok) {
      setFileMessage(result.error);
      return;
    }
    setPreview({ url: result.url, kind: result.kind });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry.judul}
      description={course?.nama}
      footer={<Button variant="secondary" onClick={onClose}>Tutup</Button>}
    >
      <div className={`tone-${tone} space-y-4`} style={courseAccentStyle(course)}>
        <div className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className="h-3 w-1.5 bg-[var(--tone)]" />
          <span
            className={
              entry.jenis === "materi"
                ? "border border-[color:var(--blue)] bg-[var(--blue)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--on-blue)]"
                : "border border-[color:var(--red)] bg-[var(--red)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--on-red)]"
            }
          >
            {JENIS_LABEL[entry.jenis]}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Pertemuan {entry.pertemuan}
          </span>
          <span className="inline-flex items-center gap-1 border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
            <Link2 size={9} aria-hidden />
            {berkas ? SUMBER_LABEL.berkas : entry.url ? SUMBER_LABEL[entry.sumber] : "Isi teks"}
          </span>
        </div>

        {entry.tautanBermasalah ? (
          <p className="border border-accent bg-accent-soft px-2 py-1 text-xs text-ink">
            Tautan ini ditandai bermasalah.
          </p>
        ) : null}

        {berkas ? (
          <div className="border-[1.5px] border-strong bg-surface p-3 shadow-[3px_3px_0_var(--line)]">
            <div className="flex items-start gap-2">
              <FileText size={16} aria-hidden className="mt-0.5 shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-medium">{berkas.nama}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  {formatFileSize(berkas.ukuran)} ·{" "}
                  {fileExtension(berkas.nama).toUpperCase() || berkas.tipe || "FILE"} ·{" "}
                  {berkas.mode === "demo" ? "Mode demo" : "Tersimpan lokal"}
                </p>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleDownload} disabled={fileBusy}>
                Unduh
              </Button>
              {canPreview ? (
                <Button variant="secondary" size="sm" onClick={handlePreview} disabled={fileBusy}>
                  Pratinjau
                </Button>
              ) : null}
            </div>

            {fileMessage ? (
              <p
                role="status"
                className="mt-2 border border-line bg-paper px-2 py-1.5 text-xs text-muted"
              >
                {fileMessage}
              </p>
            ) : null}

            {preview ? (
              <div className="mt-3 border border-line bg-paper p-2">
                {preview.kind === "pdf" ? (
                  <iframe
                    title={`Pratinjau ${berkas.nama}`}
                    src={preview.url}
                    className="h-[55vh] w-full border-0"
                  />
                ) : (
                  // Blob URLs are restricted to whitelisted image MIME types.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.url}
                    alt={`Pratinjau ${berkas.nama}`}
                    className="mx-auto max-h-[55vh] w-auto max-w-full"
                  />
                )}
                <div className="mt-2 flex justify-end">
                  <Button variant="secondary" size="sm" onClick={() => setPreview(null)}>
                    Tutup pratinjau
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {entry.isiTeks ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{entry.isiTeks}</p>
        ) : null}

        {entry.catatan ? (
          <div>
            <p className="mono-label">Catatan</p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted">
              {entry.catatan}
            </p>
          </div>
        ) : null}

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-line pt-3 text-xs">
          <dt className="text-muted">Disampaikan lewat</dt>
          <dd>
            {berkas ? SUMBER_LABEL.berkas : entry.url ? SUMBER_LABEL[entry.sumber] : "Isi teks"}
          </dd>
          {entry.jenis === "tugas" ? (
            <>
              <dt className="text-muted">Status</dt>
              <dd>
                <span
                  className={
                    status === "selesai"
                      ? "stamp inline-block border-[color:var(--green)] bg-[var(--green-soft)] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink"
                      : "stamp inline-block border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
                  }
                >
                  {STATUS_LABEL[status]}
                </span>
              </dd>
            </>
          ) : null}
          {entry.tenggat ? (
            <>
              <dt className="text-muted">Tenggat</dt>
              <dd className="font-mono">{formatTanggalJam(entry.tenggat)}</dd>
            </>
          ) : null}
          <dt className="text-muted">Ditambahkan</dt>
          <dd>{entry.ditambahkanOleh}</dd>
          <dt className="text-muted">Diperbarui</dt>
          <dd className="font-mono">{formatTanggalJam(entry.diubahPada)}</dd>
        </dl>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          {entry.url ? (
            <>
              <a
                href={entry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 border border-strong bg-ink px-3 text-xs text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)]"
              >
                Buka tautan
                <ExternalLink size={13} aria-hidden />
              </a>
              <Button variant="secondary" size="sm" onClick={copyLink}>
                Salin
                <Copy size={13} aria-hidden />
              </Button>
            </>
          ) : null}

          {manager ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onClose();
                  onEdit(entry);
                }}
              >
                Ubah
                <Pencil size={13} aria-hidden />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setProblem(entry.id, !entry.tautanBermasalah);
                  showToast(
                    entry.tautanBermasalah
                      ? "Tautan ditandai normal."
                      : "Tautan ditandai bermasalah.",
                    "info",
                  );
                }}
              >
                {entry.tautanBermasalah ? "Tandai normal" : "Tandai bermasalah"}
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onClose();
                  onDelete(entry);
                }}
              >
                Hapus
                <Trash2 size={13} aria-hidden />
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
