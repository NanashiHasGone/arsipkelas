import type { BerkasMode } from "./types";

/**
 * Local-only file storage. Blobs live in IndexedDB on this device; nothing is
 * uploaded anywhere. When IndexedDB is unavailable the store degrades to a
 * demo mode that keeps metadata only.
 */

export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "csv",
  "txt",
  "zip",
  "png",
  "jpg",
  "jpeg",
  "webp",
] as const;

const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "application/csv",
  "text/plain",
  "application/zip",
  "application/x-zip-compressed",
  "application/x-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/octet-stream",
  "",
]);

/** These types must never be opened from a blob URL. */
const BLOCKED_MIME = new Set([
  "text/html",
  "application/xhtml+xml",
  "image/svg+xml",
  "text/javascript",
  "application/javascript",
  "application/ecmascript",
  "application/x-msdownload",
  "application/x-executable",
  "application/x-sh",
  "application/x-bat",
  "application/x-msdos-program",
  "application/vnd.microsoft.portable-executable",
]);

const PREVIEW_IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

export const UPLOAD_ACCEPT = ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

export function fileExtension(name: string): string {
  const clean = name.split(/[\\/]/).pop() ?? "";
  const index = clean.lastIndexOf(".");
  return index > 0 ? clean.slice(index + 1).toLowerCase() : "";
}

export interface FileValidation {
  ok: boolean;
  error?: string;
}

/** Whitelist by extension and MIME, plus the 10 MB size cap. */
export function validatePickedFile(file: File): FileValidation {
  const ext = fileExtension(file.name);
  const mime = (file.type || "").toLowerCase();

  if (!ext) {
    return { ok: false, error: "File harus punya ekstensi yang jelas." };
  }
  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      ok: false,
      error: `Jenis file .${ext} tidak didukung. Gunakan PDF, dokumen, slide, spreadsheet, CSV, TXT, ZIP, atau gambar.`,
    };
  }
  if (BLOCKED_MIME.has(mime)) {
    return {
      ok: false,
      error: `Tipe file ${mime} tidak diizinkan karena berisiko.`,
    };
  }
  if (mime && !ALLOWED_MIME.has(mime)) {
    return {
      ok: false,
      error: `Tipe file ${mime} tidak cocok dengan ekstensi .${ext}.`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, error: "File kosong tidak bisa diunggah." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: `Ukuran file maksimal ${formatFileSize(MAX_FILE_BYTES)}.` };
  }
  return { ok: true };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 || unit === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${units[unit]}`;
}

/** Remove path separators and characters that are unsafe in download names. */
export function sanitizeFileName(name: string): string {
  const cleaned = name
    .split(/[\\/]/)
    .pop()
    ?.replace(/[<>:"|?*\u0000-\u001f]/g, "_")
    .replace(/\.{2,}/g, ".")
    .trim();
  return (cleaned || "berkas").slice(-120);
}

export function previewKind(tipe: string, nama = ""): "pdf" | "image" | null {
  const mime = (tipe || "").toLowerCase();
  const ext = fileExtension(nama);
  if (ext === "pdf" || mime === "application/pdf") return "pdf";
  if (PREVIEW_IMAGE_MIME.has(mime) || ["png", "jpg", "jpeg", "webp"].includes(ext)) return "image";
  return null;
}

/** Force a safe MIME on blob URLs; never html, svg, or scripts. */
export function previewMime(kind: "pdf" | "image", tipe: string): string {
  if (kind === "pdf") return "application/pdf";
  const mime = (tipe || "").toLowerCase();
  return PREVIEW_IMAGE_MIME.has(mime) ? mime : "image/png";
}

/** Downloads fall back to octet-stream when the stored type is not allowed. */
export function downloadMime(tipe: string): string {
  const mime = (tipe || "").toLowerCase();
  return mime && ALLOWED_MIME.has(mime) ? mime : "application/octet-stream";
}

export interface StoredFile {
  id: string;
  nama: string;
  ukuran: number;
  tipe: string;
  blob: Blob;
  disimpanPada: string;
}

export interface FilePutResult {
  ok: boolean;
  mode: BerkasMode;
  error?: string;
  warning?: string;
}

export interface FileEstimate {
  supported: boolean;
  usage: number;
  quota: number;
}

export interface FileStore {
  put(id: string, file: File): Promise<FilePutResult>;
  get(id: string): Promise<StoredFile | null>;
  remove(id: string): Promise<void>;
  estimate(): Promise<FileEstimate>;
  isAvailable(): boolean;
  list(): Promise<StoredFile[]>;
  clear(): Promise<void>;
}

const DB_NAME = "arsipkelas-files";
const STORE_NAME = "files";
const DB_VERSION = 1;
const QUOTA_MESSAGE =
  "Ruang penyimpanan browser hampir penuh. Hapus berkas lama di Pengelola atau unduh lalu hapus file ini.";

function isQuotaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String((error as { name?: unknown }).name) : "";
  const message = "message" in error ? String((error as { message?: unknown }).message) : "";
  return name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED" || /quota/i.test(message);
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB tidak tersedia."));
      return;
    }
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB gagal dibuka."));
    request.onblocked = () => reject(new Error("IndexedDB diblokir."));
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Operasi IndexedDB gagal."));
  });
}

function withStore<T>(
  db: IDBDatabase,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => Promise<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    let transaction: IDBTransaction;
    let result!: T;
    let failed = false;
    try {
      transaction = db.transaction(STORE_NAME, mode);
    } catch (error) {
      db.close();
      reject(error);
      return;
    }
    const fail = (error: unknown) => {
      if (failed) return;
      failed = true;
      db.close();
      reject(error);
    };
    transaction.oncomplete = () => {
      db.close();
      if (!failed) resolve(result);
    };
    transaction.onerror = () => fail(transaction.error ?? new Error("Transaksi IndexedDB gagal."));
    transaction.onabort = () => fail(transaction.error ?? new Error("Transaksi IndexedDB dibatalkan."));
    run(transaction.objectStore(STORE_NAME)).then(
      (value) => {
        result = value;
      },
      (error) => {
        try {
          transaction.abort();
        } catch {
          // Transaction may already be finished; ignore.
        }
        fail(error);
      },
    );
  });
}

async function idbPut(record: StoredFile): Promise<void> {
  const db = await openDatabase();
  await withStore(db, "readwrite", async (store) => {
    await requestToPromise(store.put(record));
  });
}

async function idbGet(id: string): Promise<StoredFile | null> {
  const db = await openDatabase();
  return withStore(db, "readonly", async (store) => {
    const result = await requestToPromise<StoredFile | undefined>(store.get(id));
    return result ?? null;
  });
}

async function idbRemove(id: string): Promise<void> {
  const db = await openDatabase();
  await withStore(db, "readwrite", async (store) => {
    await requestToPromise(store.delete(id));
  });
}

async function idbList(): Promise<StoredFile[]> {
  const db = await openDatabase();
  return withStore(db, "readonly", async (store) => {
    return requestToPromise<StoredFile[]>(store.getAll());
  });
}

async function idbClear(): Promise<void> {
  const db = await openDatabase();
  await withStore(db, "readwrite", async (store) => {
    await requestToPromise(store.clear());
  });
}

class HybridFileStore implements FileStore {
  private demo = false;

  isAvailable(): boolean {
    return typeof indexedDB !== "undefined" && !this.demo;
  }

  async estimate(): Promise<FileEstimate> {
    if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
      return { supported: false, usage: 0, quota: 0 };
    }
    try {
      const result = await navigator.storage.estimate();
      return {
        supported: true,
        usage: result.usage ?? 0,
        quota: result.quota ?? 0,
      };
    } catch {
      return { supported: false, usage: 0, quota: 0 };
    }
  }

  async put(id: string, file: File): Promise<FilePutResult> {
    if (!this.isAvailable()) {
      return { ok: true, mode: "demo", warning: DEMO_MESSAGE };
    }

    const estimate = await this.estimate();
    if (estimate.supported && estimate.quota > 0) {
      const headroom = estimate.quota - estimate.usage;
      if (headroom < file.size * 1.1 + 512 * 1024) {
        return { ok: false, mode: "lokal", error: QUOTA_MESSAGE };
      }
    }

    const record: StoredFile = {
      id,
      nama: file.name,
      ukuran: file.size,
      tipe: (file.type || "").toLowerCase(),
      blob: file,
      disimpanPada: new Date().toISOString(),
    };

    try {
      await idbPut(record);
      return { ok: true, mode: "lokal" };
    } catch (error) {
      if (isQuotaError(error)) {
        return { ok: false, mode: "lokal", error: QUOTA_MESSAGE };
      }
      this.demo = true;
      return {
        ok: true,
        mode: "demo",
        warning:
          "Penyimpanan file tidak tersedia di browser ini. Entri disimpan dalam mode demo tanpa isi file.",
      };
    }
  }

  async get(id: string): Promise<StoredFile | null> {
    if (!this.isAvailable()) return null;
    try {
      return await idbGet(id);
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await idbRemove(id);
    } catch {
      // Missing files and blocked storage are non-fatal.
    }
  }

  async list(): Promise<StoredFile[]> {
    if (!this.isAvailable()) return [];
    try {
      return await idbList();
    } catch {
      return [];
    }
  }

  async clear(): Promise<void> {
    if (!this.isAvailable()) return;
    try {
      await idbClear();
    } catch {
      // Nothing else to do; the caller reports the outcome.
    }
  }
}

export const DEMO_MESSAGE =
  "Mode demo: file tidak benar-benar tersimpan, hanya nama dan ukurannya.";

/** Single place to swap the implementation later. */
export const fileStore: FileStore = new HybridFileStore();
