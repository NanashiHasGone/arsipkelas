"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useToast } from "@/hooks/useToast";

type PermissionState = NotificationPermission | "unsupported" | "loading";

export function NotifyButton() {
  const { showToast } = useToast();
  const [permission, setPermission] = useState<PermissionState>("loading");

  useEffect(() => {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);
  }, []);

  async function requestPermission() {
    if (!("Notification" in window)) return;
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === "granted") {
        new Notification("ArsipKelas", {
          body: "Notifikasi aktif. Pengingat hanya muncul saat aplikasi dibuka.",
        });
        showToast("Izin notifikasi diberikan.", "success");
      } else if (result === "denied") {
        showToast("Izin notifikasi ditolak browser.", "info");
      }
    } catch {
      showToast("Browser ini tidak bisa menampilkan notifikasi.", "error");
    }
  }

  function sendExample() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      new Notification("ArsipKelas", {
        body: "Contoh pengingat: periksa daftar tenggat hari ini.",
      });
    } catch {
      showToast("Browser ini tidak bisa menampilkan notifikasi.", "error");
    }
  }

  if (permission === "loading") return null;

  if (permission === "unsupported" || permission === "denied") {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Bell size={13} aria-hidden />
        Notifikasi browser tidak aktif.
      </p>
    );
  }

  return (
    <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Bell size={13} aria-hidden />
      {permission === "granted" ? (
        <>
          Notifikasi aktif.
          <button
            type="button"
            onClick={sendExample}
            className="underline underline-offset-2 hover:text-ink"
          >
            Kirim contoh
          </button>
        </>
      ) : (
        <>
          Pengingat hanya saat aplikasi dibuka.
          <button
            type="button"
            onClick={requestPermission}
            className="underline underline-offset-2 hover:text-ink"
          >
            Aktifkan
          </button>
        </>
      )}
    </p>
  );
}
