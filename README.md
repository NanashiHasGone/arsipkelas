# ArsipKelas

Indeks materi dan tugas per mata kuliah untuk satu kelas. Aplikasi tidak menyimpan file:
hanya judul, tautan atau isi teks, dan metadata. File tetap berada di Google Drive,
e-learning, atau sumber aslinya.

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Verifikasi

```bash
npm run typecheck
npm test
npm run build
```

## Deploy ke Vercel

1. Unggah folder ini ke repositori Git.
2. Di Vercel, pilih **Add New Project** lalu impor repositori tersebut.
3. Framework terdeteksi otomatis sebagai Next.js. Build command `npm run build`, tanpa
   environment variable.
4. Deploy.

Tidak ada backend, database, API route, atau autentikasi sungguhan.

## Data dan peran

- Arsip pertama berisi lima mata kuliah contoh tanpa entri. Semua entri dihapus dari seed
  lama; data buatan pengguna tetap dipertahankan saat migrasi.
- Data kelas disimpan di `localStorage` dengan kunci `arsipkelas:v3`; status pengerjaan di
  `arsipkelas:v3:progress`; nama penambah di `arsipkelas:v3:profile`.
- Peran disimpan di `sessionStorage` (`arsipkelas:v3:role`).
- Mode Pengelola memakai PIN demo **komti2026**. Ini simulasi peran untuk prototype, bukan
  keamanan sungguhan.
- Gunakan panel **Pengelola** untuk mengosongkan entri, mengosongkan seluruh data, dan melihat
  ringkasan data serta berkas lokal.
- Materi wajib punya tautan. Tugas wajib punya tautan atau isi teks, serta tenggat. Tautan
  WhatsApp ditolak karena undangannya mudah kedaluwarsa.

## Teknologi

Next.js (App Router), TypeScript strict, Tailwind CSS, Zod, Lucide React, Vitest.
Tanpa API route dan tanpa layanan eksternal selain Google Fonts.
