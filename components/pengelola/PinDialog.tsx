"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, controlClass } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/hooks/useToast";

export function PinDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { login } = useRole();
  const { showToast } = useToast();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setPin("");
      setError("");
    }
  }, [open]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (login(pin)) {
      onClose();
      showToast("Mode Pengelola aktif. Kamu bisa menambah dan mengubah data kelas.", "success");
      return;
    }
    setError("PIN salah. Periksa kembali petunjuk di bawah kolom.");
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Masuk mode Pengelola"
      description="Simulasi peran untuk prototype, bukan keamanan sungguhan."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="form-pin">
            Masuk
          </Button>
        </>
      }
    >
      <form id="form-pin" onSubmit={handleSubmit} className="space-y-4">
        <Field
          label="PIN demo"
          htmlFor="pin-pengelola"
          error={error}
          hint="Petunjuk: PIN demo adalah komti2026."
        >
          <input
            id="pin-pengelola"
            type="password"
            autoComplete="off"
            value={pin}
            onChange={(event) => {
              setPin(event.target.value);
              if (error) setError("");
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "pin-pengelola-error" : "pin-pengelola-hint"}
            className={controlClass}
          />
        </Field>
        <p className="text-xs leading-relaxed text-muted">
          PIN hanya memisahkan tampilan pada perangkat ini.
        </p>
      </form>
    </Modal>
  );
}
