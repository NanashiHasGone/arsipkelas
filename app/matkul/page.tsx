"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { Course } from "@/lib/types";
import { canEdit } from "@/lib/permissions";
import { countEntriesForCourse } from "@/lib/services/course.service";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { PageTitle } from "@/components/ui/PageTitle";
import { CourseRow } from "@/components/matkul/CourseRow";
import { CourseForm } from "@/components/matkul/CourseForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageLoading } from "@/components/ui/PageLoading";

export default function MatkulPage() {
  const { isReady, data, courses, entries, removeCourse } = useArsip();
  const { peran } = useRole();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState<Course | null>(null);

  if (!isReady) return <PageLoading />;

  const manager = canEdit(peran);
  const affected = deleting && data ? countEntriesForCourse(data, deleting.id) : 0;
  const affectedFiles =
    deleting && data
      ? data.entries.filter(
          (entry) => entry.courseId === deleting.id && entry.berkas?.mode === "lokal",
        ).length
      : 0;

  function openForm() {
    setEditing(null);
    setFormOpen(true);
  }

  return (
    <div className="space-y-4">
      <PageTitle
        title="Mata Kuliah"
        meta={`${courses.length} mata kuliah`}
        action={
          manager ? (
            <Button size="sm" onClick={openForm}>
              <Plus size={15} aria-hidden />
              Tambah
            </Button>
          ) : undefined
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          title="Belum ada mata kuliah"
          description={
            manager
              ? "Tambahkan mata kuliah pertama."
              : "Pengelola kelas belum menambahkan mata kuliah."
          }
          action={
            manager ? (
              <Button onClick={openForm}>
                <Plus size={15} aria-hidden />
                Tambah mata kuliah
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="border-t border-line bg-surface px-3">
          {courses.map((course) => {
            const materi = entries.filter(
              (entry) => entry.courseId === course.id && entry.jenis === "materi",
            ).length;
            const tugas = entries.filter(
              (entry) => entry.courseId === course.id && entry.jenis === "tugas",
            ).length;
            return (
              <CourseRow
                key={course.id}
                course={course}
                materiCount={materi}
                tugasCount={tugas}
                onEdit={(item) => {
                  setEditing(item);
                  setFormOpen(true);
                }}
                onDelete={setDeleting}
              />
            );
          })}
        </div>
      )}

      <CourseForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        initial={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Hapus mata kuliah?"
        description={
          deleting
            ? `“${deleting.nama}” dan ${affected} entri di dalamnya akan dihapus.${
                affectedFiles > 0 ? ` ${affectedFiles} berkas lokal juga ikut dihapus.` : ""
              }`
            : ""
        }
        confirmLabel="Hapus"
        onConfirm={() => {
          if (deleting) {
            const removed = removeCourse(deleting.id);
            showToast(
              removed > 0 ? `Mata kuliah dan ${removed} entri dihapus.` : "Mata kuliah dihapus.",
              "success",
            );
          }
          setDeleting(null);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
