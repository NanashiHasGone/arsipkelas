"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Share2, RefreshCw, ExternalLink } from "lucide-react";
import Link from "next/link";
import type { Kelas } from "@/lib/types";
import { buildKelasLink } from "@/lib/kelas";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";

interface Props {
  open: boolean;
  onClose: () => void;
  kelas: Kelas;
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function BagikanKelasModal({ open, onClose, kelas }: Props) {
  const { regenerateKelasCode } = useArsip();
  const { showToast } = useToast();
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState<"tautan" | "kode" | "pesan" | null>(null);
  const [confirmNewCode, setConfirmNewCode] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    if (!open) return;
    setOrigin(window.location.origin);
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setCopied(null);
  }, [open]);

  const link = useMemo(() => (origin ? buildKelasLink(origin, kelas.kode) : ""), [origin, kelas.kode]);

  const defaultMessage = useMemo(
    () =>
      `Halo teman-teman, arsip materi dan tugas ${kelas.nama} ada di sini: ${link || "(tautan kelas)"} (kode kelas: ${kelas.kode}).`,
    [kelas.nama, kelas.kode, link],
  );

  const [message, setMessage] = useState(defaultMessage);
  useEffect(() => {
    if (open) setMessage(defaultMessage);
  }, [open, defaultMessage]);

  async function handleCopy(kind: "tautan" | "kode" | "pesan", value: string) {
    const ok = await copyText(value);
    if (!ok) {
      showToast("Gagal menyalin. Salin secara manual.", "error");
      return;
    }
    setCopied(kind);
    window.setTimeout(() => setCopied((c) => (c === kind ? null : c)), 1800);
  }

  async function handleShare() {
    if (!canShare) return;
    try {
      await navigator.share({
        title: `ArsipKelas - ${kelas.nama}`,
        text: message,
        url: link || undefined,
      });
    } catch {
      // User cancelled or share failed; no noisy error.
    }
  }

  function handleNewCode() {
    const result = regenerateKelasCode();
    setConfirmNewCode(false);
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    showToast("Kode kelas baru dibuat. Tautan lama tidak lagi sesuai.", "info");
  }

  const waHref = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Bagikan kelas"
        description="Kirim tautan kelas ke teman sekelas."
        wide
        footer={
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="border border-line bg-surface p-3">
            <p className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center border border-strong bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
                Demo
              </span>
              <span className="text-xs leading-relaxed text-muted">
                Mode demo: tautan ini belum menampilkan data Anda di perangkat lain. Data masih tersimpan di browser masing-masing.
              </span>
            </p>
          </div>

          <div>
            <p className="mono-label">Kelas</p>
            <p className="mt-1 text-base font-semibold text-ink">{kelas.nama}</p>
            <p className="mt-1 text-sm text-muted">
              {kelas.prodi} ? {kelas.fakultas}
            </p>
          </div>

          <div className="space-y-2">
            <p className="mono-label">Tautan kelas</p>
            <div className="border border-line bg-paper px-3 py-2">
              <p className="break-all font-mono text-[12px] leading-relaxed text-ink">
                {link || "Memuat tautan..."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopy("tautan", link)}
                disabled={!link}
                aria-label="Salin tautan kelas"
                className="min-h-[44px]"
              >
                <Copy size={14} aria-hidden="true" />
                {copied === "tautan" ? "Tersalin" : "Salin tautan"}
              </Button>
              <span className="sr-only" aria-live="polite">
                {copied === "tautan" ? "Tautan tersalin" : ""}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="mono-label">Kode kelas</p>
            <div className="flex flex-wrap items-end gap-3">
              <p className="font-mono text-2xl font-semibold tracking-[0.18em] text-ink">
                {kelas.kode}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCopy("kode", kelas.kode)}
                  aria-label="Salin kode kelas"
                  className="min-h-[44px]"
                >
                  <Copy size={14} aria-hidden="true" />
                  {copied === "kode" ? "Tersalin" : "Salin kode"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmNewCode(true)}
                  aria-label="Buat kode kelas baru"
                  className="min-h-[44px]"
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  Buat kode baru
                </Button>
              </div>
            </div>
            <span className="sr-only" aria-live="polite">
              {copied === "kode" ? "Kode tersalin" : ""}
            </span>
            <p className="text-xs leading-relaxed text-muted">
              Kode baru membuat tautan lama tidak sesuai. Gunakan hanya jika perlu mengganti kode.
            </p>
          </div>

          <div className="space-y-2">
            <p className="mono-label">Pesan siap kirim</p>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full border border-line bg-paper px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-faint focus:border-strong"
              aria-label="Pesan siap kirim"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleCopy("pesan", message)}
                aria-label="Salin pesan"
                className="min-h-[44px]"
              >
                <Copy size={14} aria-hidden="true" />
                {copied === "pesan" ? "Tersalin" : "Salin pesan"}
              </Button>
              <span className="sr-only" aria-live="polite">
                {copied === "pesan" ? "Pesan tersalin" : ""}
              </span>

              {canShare ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleShare}
                  className="min-h-[44px]"
                  aria-label="Bagikan pesan"
                >
                  <Share2 size={14} aria-hidden="true" />
                  Bagikan
                </Button>
              ) : (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-strong bg-ink px-3 text-xs font-medium text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)]"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  Buka WhatsApp
                </a>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted">
              Tombol ini hanya mengirim pesan keluar. Tautan WhatsApp tidak dipakai untuk mengarsipkan entri.
            </p>
          </div>

          <div className="border-t border-line pt-3">
            <Link
              href="/pengelola"
              className="inline-flex min-h-[44px] items-center text-sm text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
              onClick={onClose}
            >
              Pindahkan data lewat Ekspor/Impor
            </Link>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Untuk memindahkan data yang benar-benar tersimpan, gunakan cara cadangan manual di perangkat Anda.
            </p>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmNewCode}
        title="Buat kode kelas baru?"
        description="Kode baru akan mengganti kode lama. Tautan yang sudah dibagikan sebelumnya tidak lagi sesuai dengan kode baru."
        confirmLabel="Buat kode baru"
        cancelLabel="Batal"
        tone="primary"
        onConfirm={handleNewCode}
        onClose={() => setConfirmNewCode(false)}
      />
    </>
  );
}
