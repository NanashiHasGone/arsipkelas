"use client";

import { UserRound } from "lucide-react";
import { useState } from "react";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";
import { PERAN_LABEL } from "@/lib/permissions";
import { cx } from "@/lib/cx";
import { PinDialog } from "./PinDialog";

export function RoleSwitcher() {
  const { peran, isReady, logout } = useRole();
  const { showToast } = useToast();
  const [pinOpen, setPinOpen] = useState(false);

  if (!isReady) return null;

  const manager = peran === "pengelola";

  function handleClick() {
    if (manager) {
      logout();
      showToast("Kembali ke mode mahasiswa (lihat).", "info");
      return;
    }
    setPinOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Peran saat ini: ${PERAN_LABEL[peran]}. Klik untuk beralih peran.`}
        title={manager ? "Keluar dari mode Pengelola" : "Masuk mode Pengelola"}
        className={cx(
          "relative grid h-11 w-11 shrink-0 place-items-center border border-line bg-paper text-ink transition-colors duration-150 hover:border-strong",
          manager && "border-strong",
        )}
      >
        <UserRound size={18} aria-hidden />
        <span
          aria-hidden="true"
          className={cx(
            "absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full",
            manager ? "bg-[var(--accent)]" : "bg-muted",
          )}
        />
      </button>
      <PinDialog open={pinOpen} onClose={() => setPinOpen(false)} />
    </>
  );
}
