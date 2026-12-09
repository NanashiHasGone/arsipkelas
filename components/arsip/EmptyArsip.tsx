"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { useRole } from "@/hooks/useRole";
import { canEdit } from "@/lib/permissions";

export function EmptyArsip({ title = "Belum ada arsip" }: { title?: string }) {
  const { peran } = useRole();

  if (!canEdit(peran)) {
    return (
      <EmptyState title={title} description="Pengelola kelas belum menambahkan data." />
    );
  }

  return (
    <EmptyState
      title={title}
      action={
        <Link
          href="/arsip?baru=1"
          className="inline-flex min-h-[40px] items-center border border-strong bg-ink px-4 text-sm text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)]"
        >
          Tambah tugas atau materi pertama
        </Link>
      }
    />
  );
}
