"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import type { Entry, FilterArsip } from "@/lib/types";
import {
  EMPTY_FILTER,
  countActiveFilters,
  filterEntries,
  hasActiveFilters,
} from "@/lib/search";
import { canEdit } from "@/lib/permissions";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { PageTitle } from "@/components/ui/PageTitle";
import { FilterBar } from "@/components/arsip/FilterBar";
import { ActiveChips } from "@/components/arsip/ActiveChips";
import { EntryList } from "@/components/arsip/EntryList";
import { EntryForm } from "@/components/arsip/EntryForm";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageLoading } from "@/components/ui/PageLoading";

function ArsipContent() {
  const { isReady, data, courses, entries, progress, removeEntry } = useArsip();
  const { peran } = useRole();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<FilterArsip>(() => ({
    ...EMPTY_FILTER,
    q: searchParams.get("q") ?? "",
    courseId: searchParams.get("courseId") ?? "",
    jenis:
      searchParams.get("jenis") === "materi" || searchParams.get("jenis") === "tugas"
        ? (searchParams.get("jenis") as "materi" | "tugas")
        : "",
  }));
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [deleting, setDeleting] = useState<Entry | null>(null);
  const manager = canEdit(peran);

  const qParam = searchParams.get("q") ?? "";
  const courseParam = searchParams.get("courseId") ?? "";
  const jenisRaw = searchParams.get("jenis");
  const jenisParam =
    jenisRaw === "materi" || jenisRaw === "tugas" ? (jenisRaw as "materi" | "tugas") : "";
  const baruParam = searchParams.get("baru");
  useEffect(() => {
    setFilter((current) => ({
      ...current,
      q: qParam,
      courseId: courseParam,
      jenis: jenisParam,
    }));
  }, [qParam, courseParam, jenisParam]);

  useEffect(() => {
    if (baruParam !== "1" || !isReady || !manager) return;
    setEditing(null);
    setFormOpen(true);
  }, [baruParam, isReady, manager]);

  const filtered = useMemo(
    () => filterEntries(entries, courses, progress, filter),
    [entries, courses, progress, filter],
  );
  const activeCount = countActiveFilters(filter);

  if (!isReady) return <PageLoading />;

  function openForm() {
    setEditing(null);
    setFormOpen(true);
  }

  function patchFilter(patch: Partial<FilterArsip>) {
    setFilter((current) => ({ ...current, ...patch }));
  }

  function resetFilter() {
    setFilter({ ...EMPTY_FILTER });
  }

  const emptyArchive = (!data || entries.length === 0) && !hasActiveFilters(filter);

  return (
    <div className="space-y-4">
      <PageTitle
        title="Arsip"
        meta={`${entries.length} entri`}
        action={
          manager ? (
            <Button size="sm" onClick={openForm}>
              <Plus size={15} aria-hidden />
              Tambah
            </Button>
          ) : undefined
        }
      />

      <FilterBar
        filter={filter}
        courses={courses}
        activeCount={activeCount}
        onChange={patchFilter}
        onReset={resetFilter}
      />
      <ActiveChips
        filter={filter}
        courses={courses}
        onChange={patchFilter}
        onReset={resetFilter}
      />

      {hasActiveFilters(filter) && filtered.length > 0 ? (
        <p className="text-xs text-muted" role="status">
          {filtered.length} entri
        </p>
      ) : null}

      {filtered.length === 0 ? (
        hasActiveFilters(filter) ? (
          <EmptyState
            title="Tidak ada hasil"
            description="Coba kata kunci lain atau reset filter."
            action={
              <Button variant="secondary" size="sm" onClick={resetFilter}>
                Reset filter
              </Button>
            }
          />
        ) : emptyArchive && manager ? (
          <EmptyState
            title="Belum ada arsip"
            action={
              <Button onClick={openForm}>Tambah tugas atau materi pertama</Button>
            }
          />
        ) : (
          <EmptyState
            title="Belum ada arsip"
            description="Pengelola kelas belum menambahkan data."
          />
        )
      ) : (
        <EntryList
          entries={filtered}
          courses={courses}
          onEdit={(entry) => {
            setEditing(entry);
            setFormOpen(true);
          }}
          onDelete={setDeleting}
        />
      )}

      {manager ? (
        <EntryForm
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          initial={editing}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus entri?"
        description={
          deleting
            ? `Entri “${deleting.judul}” akan dihapus dari arsip ini.${
                deleting.berkas ? " Berkas lampirannya juga dihapus dari perangkat ini." : ""
              }`
            : ""
        }
        confirmLabel="Hapus"
        onConfirm={() => {
          if (deleting) {
            removeEntry(deleting.id);
            showToast("Entri dihapus.", "success");
          }
          setDeleting(null);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

export default function ArsipPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ArsipContent />
    </Suspense>
  );
}
