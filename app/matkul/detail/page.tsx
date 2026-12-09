"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Pencil, Plus } from "lucide-react";
import type { Entry } from "@/lib/types";
import { canEdit } from "@/lib/permissions";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { PageTitle } from "@/components/ui/PageTitle";
import { EntryList } from "@/components/arsip/EntryList";
import { EntryForm } from "@/components/arsip/EntryForm";
import { CourseForm } from "@/components/matkul/CourseForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageLoading } from "@/components/ui/PageLoading";

function DetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const { isReady, courses, entries, removeEntry } = useArsip();
  const { peran } = useRole();
  const { showToast } = useToast();
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [entryFormOpen, setEntryFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<Entry | null>(null);

  if (!isReady) return <PageLoading />;

  const course = courses.find((item) => item.id === id);
  if (!course) {
    return (
      <div className="space-y-4">
        <BackLink />
        <EmptyState
          title="Mata kuliah tidak ditemukan"
          description="Mata kuliah ini mungkin sudah dihapus."
          action={
            <Link
              href="/matkul"
              className="inline-flex min-h-[40px] items-center border border-line px-3 text-sm hover:border-ink"
            >
              Kembali ke daftar
            </Link>
          }
        />
      </div>
    );
  }

  const manager = canEdit(peran);
  const courseEntries = entries
    .filter((entry) => entry.courseId === course.id)
    .sort((a, b) => a.pertemuan - b.pertemuan);

  return (
    <div className="space-y-4">
      <BackLink />
      <PageTitle
        title={course.nama}
        meta={[course.kode, course.dosen].filter(Boolean).join(" · ") || "Mata kuliah"}
        action={
          manager ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => {
                  setEditingEntry(null);
                  setEntryFormOpen(true);
                }}
              >
                <Plus size={14} aria-hidden />
                Tambah
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setCourseFormOpen(true)}>
                <Pencil size={14} aria-hidden />
                Ubah
              </Button>
            </div>
          ) : undefined
        }
      />

      {courseEntries.length === 0 ? (
        <EmptyState
          title="Belum ada entri"
          description={
            manager ? "Tambahkan materi atau tugas." : "Pengelola kelas belum menambahkan data."
          }
          action={
            manager ? (
              <Button
                onClick={() => {
                  setEditingEntry(null);
                  setEntryFormOpen(true);
                }}
              >
                <Plus size={15} aria-hidden />
                Tambah entri
              </Button>
            ) : undefined
          }
        />
      ) : (
        <EntryList
          entries={courseEntries}
          courses={courses}
          onEdit={(entry) => {
            setEditingEntry(entry);
            setEntryFormOpen(true);
          }}
          onDelete={setDeletingEntry}
        />
      )}

      <EntryForm
        open={entryFormOpen}
        onClose={() => {
          setEntryFormOpen(false);
          setEditingEntry(null);
        }}
        initial={editingEntry}
        defaultCourseId={course.id}
      />

      <CourseForm
        open={courseFormOpen}
        onClose={() => setCourseFormOpen(false)}
        initial={course}
      />

      <ConfirmDialog
        open={Boolean(deletingEntry)}
        title="Hapus entri?"
        description={deletingEntry ? `Entri “${deletingEntry.judul}” akan dihapus.` : ""}
        confirmLabel="Hapus"
        onConfirm={() => {
          if (deletingEntry) {
            removeEntry(deletingEntry.id);
            showToast("Entri dihapus.", "success");
          }
          setDeletingEntry(null);
        }}
        onClose={() => setDeletingEntry(null)}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/matkul"
      className="inline-flex min-h-[32px] items-center gap-1 text-xs text-muted hover:text-ink"
    >
      <ArrowLeft size={13} aria-hidden />
      Semua mata kuliah
    </Link>
  );
}

export default function MatkulDetailPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <DetailContent />
    </Suspense>
  );
}
