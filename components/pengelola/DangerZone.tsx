"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useArsip } from "@/hooks/useArsip";

export function DangerZone() {
  const { clearEntries, clearAll, entries, courses } = useArsip();
  const [confirm, setConfirm] = useState<"entries" | "all" | null>(null);
  const localFiles = entries.filter((entry) => entry.berkas?.mode === "lokal").length;
  const fileNote =
    localFiles > 0 ? ` ${localFiles} berkas lokal juga ikut dihapus.` : "";

  return (
    <section className="border border-line p-4 sm:p-5">
      <h2 className="text-sm font-semibold">Kosongkan data</h2>
      <p className="mt-1 text-xs text-muted">Tindakan ini tidak bisa dibatalkan.</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setConfirm("entries")}
          disabled={entries.length === 0}
        >
          Kosongkan semua entri
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => setConfirm("all")}
          disabled={entries.length === 0 && courses.length === 0}
        >
          Kosongkan semuanya (termasuk mata kuliah)
        </Button>
      </div>

      <ConfirmDialog
        open={confirm === "entries"}
        title="Kosongkan semua entri?"
        description={`${entries.length} entri akan dihapus.${fileNote} ${courses.length} mata kuliah tetap disimpan.`}
        confirmLabel="Kosongkan entri"
        onConfirm={() => {
          clearEntries();
          setConfirm(null);
        }}
        onClose={() => setConfirm(null)}
      />

      <ConfirmDialog
        open={confirm === "all"}
        title="Kosongkan semuanya?"
        description={`Semua entri, mata kuliah, dan status pengerjaan di perangkat ini akan dihapus.${fileNote}`}
        confirmLabel="Kosongkan semuanya"
        onConfirm={() => {
          clearAll();
          setConfirm(null);
        }}
        onClose={() => setConfirm(null)}
      />
    </section>
  );
}
