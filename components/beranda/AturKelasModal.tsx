"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Kelas } from "@/lib/types";
import { useArsip } from "@/hooks/useArsip";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { Field, controlClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Kelas | null;
}

export function AturKelasModal({ open, onClose, initial }: Props) {
  const { saveKelas } = useArsip();
  const { showToast } = useToast();
  const [nama, setNama] = useState("");
  const [prodi, setProdi] = useState("");
  const [fakultas, setFakultas] = useState("");
  const [errors, setErrors] = useState<{ nama?: string; prodi?: string; fakultas?: string }>({});

  useEffect(() => {
    if (!open) return;
    setNama(initial?.nama ?? "");
    setProdi(initial?.prodi ?? "");
    setFakultas(initial?.fakultas ?? "");
    setErrors({});
  }, [open, initial]);

  function validate() {
    const next: { nama?: string; prodi?: string; fakultas?: string } = {};
    const n = nama.trim();
    const p = prodi.trim();
    const f = fakultas.trim();
    if (!n) next.nama = "Nama kelas wajib diisi.";
    else if (n.length > 40) next.nama = "Maksimal 40 karakter.";
    if (!p) next.prodi = "Prodi wajib diisi.";
    else if (p.length > 60) next.prodi = "Maksimal 60 karakter.";
    if (!f) next.fakultas = "Fakultas wajib diisi.";
    else if (f.length > 60) next.fakultas = "Maksimal 60 karakter.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    const result = saveKelas({ nama, prodi, fakultas });
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    showToast("Identitas kelas disimpan.", "success");
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Atur kelas"
      description="Identitas ini tampil di Beranda dan saat kelas dibagikan."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="atur-kelas-form">
            Simpan
          </Button>
        </>
      }
    >
      <form id="atur-kelas-form" className="space-y-4" onSubmit={handleSubmit} noValidate>
        <Field label="Nama kelas" htmlFor="kelas-nama" error={errors.nama}>
          <input
            id="kelas-nama"
            className={controlClass}
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            maxLength={40}
            placeholder="Contoh: PTT 4A"
            autoComplete="off"
            aria-invalid={errors.nama ? true : undefined}
            aria-describedby={errors.nama ? "kelas-nama-error" : undefined}
          />
        </Field>

        <Field label="Prodi" htmlFor="kelas-prodi" error={errors.prodi}>
          <input
            id="kelas-prodi"
            className={controlClass}
            value={prodi}
            onChange={(e) => setProdi(e.target.value)}
            maxLength={60}
            placeholder="Contoh: Teknik Informatika"
            autoComplete="off"
            aria-invalid={errors.prodi ? true : undefined}
            aria-describedby={errors.prodi ? "kelas-prodi-error" : undefined}
          />
        </Field>

        <Field label="Fakultas" htmlFor="kelas-fakultas" error={errors.fakultas}>
          <input
            id="kelas-fakultas"
            className={controlClass}
            value={fakultas}
            onChange={(e) => setFakultas(e.target.value)}
            maxLength={60}
            placeholder="Contoh: Fakultas Teknik"
            autoComplete="off"
            aria-invalid={errors.fakultas ? true : undefined}
            aria-describedby={errors.fakultas ? "kelas-fakultas-error" : undefined}
          />
        </Field>
      </form>
    </Modal>
  );
}
