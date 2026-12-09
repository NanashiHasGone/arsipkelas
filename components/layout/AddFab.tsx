"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { useRole } from "@/hooks/useRole";

/** Manager-only shortcut for the one recurring action: add an entry. */
export function AddFab() {
  const pathname = usePathname();
  const { peran, isReady } = useRole();

  if (!isReady || peran !== "pengelola" || pathname === "/pengelola") return null;

  return (
    <Link
      href="/arsip?baru=1"
      className="fixed bottom-20 right-4 z-40 inline-flex h-12 items-center gap-1.5 bg-ink px-4 text-sm font-medium text-paper shadow-[3px_3px_0_var(--accent)] transition-[transform,box-shadow,background-color] duration-150 hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_var(--accent)] md:bottom-6 md:right-6"
    >
      <Plus size={16} aria-hidden />
      Tambah
    </Link>
  );
}
