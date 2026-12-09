import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16">
      <p className="mono-label">404</p>
      <h1 className="mt-1 text-xl font-semibold tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-1 text-sm text-muted">Tautan ini tidak ada di ArsipKelas.</p>
      <div className="mt-4">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center border border-line px-3 text-sm hover:border-ink"
        >
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
