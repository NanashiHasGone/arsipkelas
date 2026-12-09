import type { BerkasMeta } from "./types";
import {
  downloadMime,
  fileStore,
  previewKind,
  previewMime,
  sanitizeFileName,
} from "./filestore";

export const MISSING_FILE_MESSAGE =
  "File ini tidak ada di perangkat ini. Minta pengelola membagikan tautan Drive.";

export const DEMO_FILE_MESSAGE =
  "File ini hanya metadata mode demo, jadi isinya tidak tersimpan di perangkat ini. Minta pengelola membagikan tautan Drive.";

export type LoadedBerkas =
  | { ok: true; blob: Blob; tipe: string }
  | { ok: false; error: string };

export async function loadBerkas(berkas: BerkasMeta): Promise<LoadedBerkas> {
  if (berkas.mode === "demo") {
    return { ok: false, error: DEMO_FILE_MESSAGE };
  }
  const record = await fileStore.get(berkas.id);
  if (!record) return { ok: false, error: MISSING_FILE_MESSAGE };
  return { ok: true, blob: record.blob, tipe: record.tipe || berkas.tipe };
}

/** Download with a sanitized name and a whitelisted MIME type. */
export async function downloadBerkas(berkas: BerkasMeta): Promise<{ ok: boolean; error?: string }> {
  const loaded = await loadBerkas(berkas);
  if (!loaded.ok) return { ok: false, error: loaded.error };

  const blob = new Blob([loaded.blob], { type: downloadMime(loaded.tipe) });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = sanitizeFileName(berkas.nama);
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { ok: true };
}

/**
 * Build a preview URL only for PDF and images. Other types are downloaded
 * directly by the caller.
 */
export async function createPreviewUrl(
  berkas: BerkasMeta,
): Promise<{ ok: true; url: string; kind: "pdf" | "image" } | { ok: false; error: string }> {
  const kind = previewKind(berkas.tipe, berkas.nama);
  if (!kind) {
    return { ok: false, error: "Tipe file ini tidak bisa dipratinjau. Unduh saja filenya." };
  }
  const loaded = await loadBerkas(berkas);
  if (!loaded.ok) return { ok: false, error: loaded.error };

  const blob = new Blob([loaded.blob], { type: previewMime(kind, loaded.tipe) });
  return { ok: true, url: URL.createObjectURL(blob), kind };
}
