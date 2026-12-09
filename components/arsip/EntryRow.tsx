"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  ExternalLink,
  FileText,
  FolderOpen,
  GraduationCap,
  Link2,
  MessageCircle,
} from "lucide-react";
import type { Course, Entry, Sumber } from "@/lib/types";
import { JENIS_LABEL, STATUS_LABEL, SUMBER_LABEL } from "@/lib/constants";
import { courseTone, courseAccentStyle } from "@/lib/course-color";
import { downloadBerkas } from "@/lib/file-actions";
import { canEdit } from "@/lib/permissions";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { cx } from "@/lib/cx";
import { RowMenu, type RowMenuItem } from "@/components/ui/RowMenu";
import { DeadlineBadge } from "./DeadlineBadge";

const SOURCE_ICON: Record<Sumber, typeof Link2> = {
  drive: FolderOpen,
  elearning: GraduationCap,
  whatsapp: MessageCircle,
  berkas: FileText,
  lainnya: Link2,
};

export function EntryRow({
  entry,
  course,
  index,
  onOpen,
  onEdit,
  onDelete,
}: {
  entry: Entry;
  course?: Course;
  index: number;
  onOpen: () => void;
  onEdit: (entry: Entry) => void;
  onDelete: (entry: Entry) => void;
}) {
  const { peran } = useRole();
  const { progress, setProblem } = useArsip();
  const { showToast } = useToast();
  const manager = canEdit(peran);
  const status = progress[entry.id] ?? "belum";
  const hasBerkas = Boolean(entry.berkas);
  const tone = course ? courseTone(course) : "neutral";
  const sourceLabel = entry.berkas
    ? SUMBER_LABEL.berkas
    : entry.url
      ? SUMBER_LABEL[entry.sumber]
      : "Isi teks";
  const SourceIcon = entry.url ? SOURCE_ICON[entry.sumber] : FileText;

  const [justDone, setJustDone] = useState(false);
  const previousStatus = useRef(status);

  useEffect(() => {
    if (status === "selesai" && previousStatus.current !== "selesai") {
      setJustDone(true);
      previousStatus.current = status;
      const timer = window.setTimeout(() => setJustDone(false), 260);
      return () => window.clearTimeout(timer);
    }
    previousStatus.current = status;
  }, [status]);

  async function copyLink() {
    if (!entry.url) return;
    try {
      await navigator.clipboard.writeText(entry.url);
      showToast("Tautan disalin.", "success");
    } catch {
      showToast("Gagal menyalin tautan.", "error");
    }
  }

  async function unduhBerkas() {
    if (!entry.berkas) return;
    const result = await downloadBerkas(entry.berkas);
    showToast(
      result.ok ? "Berkas diunduh." : (result.error ?? "Berkas gagal diunduh."),
      result.ok ? "success" : "error",
    );
  }

  const menuItems: RowMenuItem[] = [];
  if (entry.url) {
    menuItems.push({ label: "Salin tautan", onSelect: copyLink });
  }
  if (entry.berkas) {
    menuItems.push({ label: "Unduh berkas", onSelect: unduhBerkas });
  }
  if (manager) {
    menuItems.push({ label: "Ubah", onSelect: () => onEdit(entry) });
    menuItems.push({
      label: entry.tautanBermasalah ? "Tandai tautan normal" : "Tandai tautan bermasalah",
      onSelect: () => {
        setProblem(entry.id, !entry.tautanBermasalah);
        showToast(
          entry.tautanBermasalah ? "Tautan ditandai normal." : "Tautan ditandai bermasalah.",
          "info",
        );
      },
    });
    menuItems.push({ label: "Hapus", onSelect: () => onDelete(entry), danger: true });
  }

  return (
    <div
      className={cx(
        "group flex items-start gap-2 border-b border-line py-3 transition-colors duration-150 hover:bg-[var(--tone-soft)]",
        `tone-${tone}`,
      )}
      style={courseAccentStyle(course)}
    >
      <span aria-hidden="true" className="w-6 shrink-0 pt-0.5 font-mono text-[11px] text-muted">
        {String(index + 1).padStart(2, "0")}
      </span>

      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span
          className={cx(
            "block text-[15px] font-semibold leading-snug",
            entry.tautanBermasalah && "text-muted line-through decoration-2",
          )}
        >
          {entry.judul}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          <span
            className={cx(
              "shrink-0 border px-1 py-px text-[9px] tracking-[0.12em]",
              entry.jenis === "materi"
                ? "border-[color:var(--blue)] bg-[var(--blue)] text-[var(--on-blue)]"
                : "border-[color:var(--red)] bg-[var(--red)] text-[var(--on-red)]",
            )}
          >
            {JENIS_LABEL[entry.jenis]}
          </span>

          <span className="inline-flex min-w-0 items-center gap-1 border border-[color:var(--tone)] bg-[var(--tone-soft)] px-1 py-px">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 bg-[var(--tone)]"
            />
            <span className="min-w-0 truncate">
              {course?.nama ?? "Mata kuliah"} · Pertemuan {entry.pertemuan}
            </span>
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 border border-line px-1 py-px text-[9px] tracking-[0.1em]">
            <SourceIcon size={9} aria-hidden />
            {sourceLabel}
          </span>

          {entry.berkas ? (
            <span className="shrink-0 border border-line px-1 py-px text-[9px] tracking-[0.12em]">
              {entry.berkas.mode === "demo" ? "DEMO" : "BERKAS"}
            </span>
          ) : null}
        </span>
      </button>

      <div className="flex shrink-0 flex-col items-end gap-1">
        {entry.jenis === "tugas" && entry.tenggat ? (
          <DeadlineBadge tenggat={entry.tenggat} showCountdown={false} />
        ) : null}
        {entry.jenis === "tugas" ? (
          <span
            className={cx(
              "stamp px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
              status === "selesai"
                ? "border-[color:var(--green)] bg-[var(--green-soft)] text-ink"
                : "border-line text-muted",
              status === "selesai" && justDone && "stamp-pop",
            )}
          >
            {STATUS_LABEL[status]}
          </span>
        ) : null}
      </div>

      <ChevronRight
        size={14}
        aria-hidden
        className="mt-2 hidden shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-1 sm:block"
      />

      <div className="flex shrink-0 items-center gap-1">
        {entry.url ? (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-1 border border-line bg-paper px-2 text-xs text-ink hover:border-strong"
          >
            Buka
            <ExternalLink size={12} aria-hidden />
          </a>
        ) : hasBerkas ? (
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-[34px] items-center gap-1 border border-line bg-paper px-2 text-xs text-ink hover:border-strong"
          >
            Buka
            <FileText size={12} aria-hidden />
          </button>
        ) : null}
        {menuItems.length > 0 ? (
          <RowMenu label={`Aksi untuk ${entry.judul}`} items={menuItems} />
        ) : null}
      </div>
    </div>
  );
}
