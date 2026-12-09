"use client";

import { useCallback, useEffect, useState } from "react";
import { HardDrive } from "lucide-react";
import { fileStore, formatFileSize } from "@/lib/filestore";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function FileStoragePanel() {
  const { entries } = useArsip();
  const { showToast } = useToast();
  const [available, setAvailable] = useState(true);
  const [count, setCount] = useState(0);
  const [used, setUsed] = useState(0);
  const [quota, setQuota] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const demoCount = entries.filter((entry) => entry.berkas?.mode === "demo").length;

  const refresh = useCallback(async () => {
    const isAvailable = fileStore.isAvailable();
    const [files, estimate] = await Promise.all([fileStore.list(), fileStore.estimate()]);
    setAvailable(isAvailable);
    setCount(files.length);
    setUsed(estimate.supported ? estimate.usage : files.reduce((sum, file) => sum + file.ukuran, 0));
    setQuota(estimate.supported ? estimate.quota : 0);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, entries]);

  async function clearFiles() {
    setBusy(true);
    await fileStore.clear();
    await refresh();
    setBusy(false);
    setConfirmOpen(false);
    showToast("Semua berkas lokal dihapus. Entri tetap ada.", "success");
  }

  return (
    <section className="border border-line p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm font-semibold">
            <HardDrive size={15} aria-hidden />
            Berkas lokal
          </h2>
          <p className="mt-1 text-xs text-muted">
            File tidak ikut diekspor. Bagikan file lewat tautan Drive.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setConfirmOpen(true)}
          disabled={busy || count === 0}
        >
          Hapus semua berkas lokal
        </Button>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-muted">Berkas lokal</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums">{count}</dd>
        </div>
        <div>
          <dt className="text-muted">Entri mode demo</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums">{demoCount}</dd>
        </div>
        <div>
          <dt className="text-muted">Ruang terpakai</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatFileSize(used)}</dd>
        </div>
      </dl>

      <p className="mt-2 text-[11px] leading-snug text-muted">
        {available
          ? quota > 0
            ? `Perkiraan kuota browser: ${formatFileSize(used)} dari ${formatFileSize(quota)}.`
            : "Browser ini tidak melaporkan kuota penyimpanan."
          : "Penyimpanan file tidak tersedia di browser ini. Entri baru memakai mode demo tanpa isi file."}
      </p>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus semua berkas lokal?"
        description={`${count} berkas akan dihapus dari perangkat ini. Entri tetap ada, tetapi pratinjau dan unduhan tidak tersedia sampai file diunggah ulang.`}
        confirmLabel="Hapus berkas"
        onConfirm={() => void clearFiles()}
        onClose={() => setConfirmOpen(false)}
      />
    </section>
  );
}
