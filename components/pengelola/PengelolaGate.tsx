"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { PinDialog } from "./PinDialog";

export function PengelolaGate() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-[1.5px] border-strong bg-paper p-5 shadow-[4px_4px_0_var(--line)]">
      <h2 className="text-base font-semibold">Mode mahasiswa aktif</h2>
      <p className="mt-1 text-sm text-muted">
        Masuk mode Pengelola dengan PIN demo untuk mengubah data.
      </p>
      <div className="mt-4">
        <Button onClick={() => setOpen(true)}>Masuk mode Pengelola</Button>
      </div>
      <PinDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
