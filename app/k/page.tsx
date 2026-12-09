"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { canEdit } from "@/lib/permissions";
import { normalizeKelasCode } from "@/lib/kelas";
import { PageLoading } from "@/components/ui/PageLoading";

function KodeContent() {
  const searchParams = useSearchParams();
  const { isReady, data } = useArsip();
  const { peran } = useRole();

  const rawKode = searchParams.get("kode") ?? "";
  const kode = normalizeKelasCode(rawKode);
  const localKelas = data?.kelas;
  const cocok = Boolean(kode && localKelas?.kode && normalizeKelasCode(localKelas.kode) === kode);
  const kodeValid = kode.length >= 4;

  if (!isReady) return <PageLoading />;

  if (!kodeValid) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 py-4">
        <p className="mono-label text-[var(--accent)]">Undangan kelas</p>
        <h1 className="text-[clamp(1.6rem,4vw,2.2rem)] font-semibold leading-tight tracking-tight">
          Kode kelas tidak ditemukan
        </h1>
        <p className="max-w-lg text-sm leading-relaxed text-muted">
          Kode kelas kosong atau tidak valid. Minta Komti mengirim ulang tautan undangan.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center border border-strong bg-ink px-4 text-sm font-medium text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <div className="space-y-2">
        <p className="mono-label text-[var(--accent)]">Undangan kelas</p>
        <h1 className="text-[clamp(1.6rem,4vw,2.3rem)] font-semibold leading-tight tracking-tight">
          Anda diundang ke ArsipKelas
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          Kode kelas:{" "}
          <span className="font-mono text-[13px] font-semibold tracking-[0.12em] text-ink">{kode}</span>
        </p>
      </div>

      {cocok && localKelas ? (
        <section className="border border-line bg-surface p-4 sm:p-5">
          <p className="mono-label">Kelas di perangkat ini</p>
          <p className="mt-2 text-lg font-semibold text-ink">{localKelas.nama}</p>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Prodi</dt>
              <dd className="mt-1 text-sm text-ink">{localKelas.prodi}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">Fakultas</dt>
              <dd className="mt-1 text-sm text-ink">{localKelas.fakultas}</dd>
            </div>
          </dl>
        </section>
      ) : null}

      <section className="border border-line p-4 sm:p-5">
        <p className="mono-label">Catatan demo</p>
        <p className="mt-2 text-sm leading-relaxed text-ink">
          Pada versi demo ini, data kelas belum dibagikan otomatis ke perangkat lain. Tautan dan kode
          hanya membantu mengenali kelas.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {canEdit(peran)
            ? "Untuk memindahkan data yang sudah ada, minta Komti mengirim berkas Ekspor, lalu impor di tab Pengelola."
            : "Untuk melihat isi arsip di perangkat ini, minta Komti menyiapkan data pada perangkat yang sama."}
        </p>
        {canEdit(peran) ? (
          <Link
            href="/pengelola"
            className="mt-3 inline-flex min-h-[44px] items-center text-sm text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            Buka tab Pengelola
          </Link>
        ) : null}
      </section>

      <div>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center border border-strong bg-ink px-4 text-sm font-medium text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)]"
        >
          Buka ArsipKelas
        </Link>
      </div>
    </div>
  );
}

export default function KPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <KodeContent />
    </Suspense>
  );
}
