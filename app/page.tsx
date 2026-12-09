"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ChevronRight, Settings2, Share2 } from "lucide-react";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { canEdit } from "@/lib/permissions";
import { getUpcoming } from "@/lib/deadline";
import { courseTone, courseAccentStyle } from "@/lib/course-color";
import { SummaryTile } from "@/components/arsip/SummaryTile";
import { DeadlineBadge } from "@/components/arsip/DeadlineBadge";
import { EmptyArsip } from "@/components/arsip/EmptyArsip";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { PageLoading } from "@/components/ui/PageLoading";
import { AturKelasModal } from "@/components/beranda/AturKelasModal";
import { BagikanKelasModal } from "@/components/beranda/BagikanKelasModal";

export default function HomePage() {
  const { isReady, courses, entries, progress, data } = useArsip();
  const { peran } = useRole();
  const [aturOpen, setAturOpen] = useState(false);
  const [bagikanOpen, setBagikanOpen] = useState(false);

  if (!isReady) return <PageLoading />;

  const isManager = canEdit(peran);
  const kelas = data?.kelas;

  if (courses.length === 0 && entries.length === 0) {
    return (
      <div className="space-y-5">
        <h1 className="sr-only">Beranda</h1>
        <IdentityPanel
          kelas={kelas}
          isManager={isManager}
          onAtur={() => setAturOpen(true)}
          onBagikan={() => setBagikanOpen(true)}
        />
        <EmptyArsip />

        <AturKelasModal open={aturOpen} onClose={() => setAturOpen(false)} initial={kelas} />
        {kelas ? (
          <BagikanKelasModal open={bagikanOpen} onClose={() => setBagikanOpen(false)} kelas={kelas} />
        ) : null}
      </div>
    );
  }

  const totalTugas = entries.filter((entry) => entry.jenis === "tugas").length;
  const totalMateri = entries.filter((entry) => entry.jenis === "materi").length;
  const upcoming = getUpcoming(entries, progress, 5);
  const courseById = new Map(courses.map((course) => [course.id, course]));

  return (
    <div className="space-y-8">
      <h1 className="sr-only">Beranda</h1>

      <IdentityPanel
        kelas={kelas}
        isManager={isManager}
        onAtur={() => setAturOpen(true)}
        onBagikan={() => setBagikanOpen(true)}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <SummaryTile value={totalTugas} label="Total tugas" tone="blue" href="/arsip?jenis=tugas" />
        <SummaryTile value={totalMateri} label="Total materi" tone="yellow" href="/arsip?jenis=materi" />
      </div>

      <section aria-labelledby="tenggat-terdekat" className="space-y-3">
        <SectionTitle
          title="Tenggat terdekat"
          action={
            <Link href="/tenggat" className="text-xs text-muted hover:text-ink">
              Lihat semua
            </Link>
          }
        />
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted">Tidak ada tugas dengan tenggat aktif.</p>
        ) : (
          <ul className="border-t border-line">
            {upcoming.map((entry) => {
              const course = courseById.get(entry.courseId);
              const tone = course ? courseTone(course) : "neutral";
              return (
                <li
                  key={entry.id}
                  className={`tone-${tone} flex items-center justify-between gap-4 border-b border-line py-3 transition-colors duration-150 hover:bg-[var(--tone-soft)]`}
                  style={courseAccentStyle(course)}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--tone)]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">{entry.judul}</p>
                      <p className="truncate text-xs text-muted">
                        {course?.nama ?? "Mata kuliah"} ? Pertemuan {entry.pertemuan}
                      </p>
                    </div>
                  </div>
                  {entry.tenggat ? <DeadlineBadge tenggat={entry.tenggat} /> : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="mata-kuliah" className="space-y-3">
        <SectionTitle
          title="Mata kuliah"
          action={
            <Link href="/matkul" className="text-xs text-muted hover:text-ink">
              Semua mata kuliah
            </Link>
          }
        />
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const tone = courseTone(course);
            return (
              <li key={course.id} style={courseAccentStyle(course)}>
                <Link
                  href={`/matkul/detail?id=${encodeURIComponent(course.id)}`}
                  className={`tone-${tone} group flex min-h-[44px] items-center gap-3 border-l-[3px] border-l-[var(--tone)] border-y border-y-line border-r border-r-line bg-paper px-3 py-3 transition-colors duration-150 hover:bg-[var(--tone-soft)]`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{course.nama}</p>
                    {course.kode ? (
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        {course.kode}
                      </p>
                    ) : null}
                  </div>
                  <ChevronRight
                    size={15}
                    aria-hidden
                    className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <AturKelasModal open={aturOpen} onClose={() => setAturOpen(false)} initial={kelas} />
      {kelas ? (
        <BagikanKelasModal open={bagikanOpen} onClose={() => setBagikanOpen(false)} kelas={kelas} />
      ) : null}
    </div>
  );
}

function IdentityPanel({
  kelas,
  isManager,
  onAtur,
  onBagikan,
}: {
  kelas: { nama: string; prodi: string; fakultas: string; kode: string } | undefined;
  isManager: boolean;
  onAtur: () => void;
  onBagikan: () => void;
}) {
  const configured = Boolean(kelas?.nama && kelas?.prodi && kelas?.fakultas);
  const nama = configured ? kelas!.nama : "Kelas belum diatur";
  const prodi = configured ? kelas!.prodi : "-";
  const fakultas = configured ? kelas!.fakultas : "-";

  return (
    <section
      aria-label="Identitas kelas"
      className="search-panel on-accent px-4 py-6 sm:px-7 sm:py-7"
      style={{
        backgroundColor: "#D52D29",
        color: "#FFFFFF",
        borderColor: "var(--strong)",
        "--hero": "#D52D29",
        "--on-hero": "#FFFFFF",
        "--hero-line": "var(--strong)",
      } as CSSProperties}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/90">
        Kelas
      </p>
      <h2 className="mt-2 max-w-3xl text-[clamp(1.7rem,4.6vw,2.8rem)] font-semibold leading-[1.08] tracking-tight text-white">
        {nama}
      </h2>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-6">
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/90">
            Prodi
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-white sm:text-[15px]">{prodi}</dd>
        </div>
        <div className="min-w-0">
          <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/90">
            Fakultas
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-white sm:text-[15px]">{fakultas}</dd>
        </div>
      </dl>

      {isManager ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onBagikan}
            disabled={!configured}
            className="inline-flex min-h-[44px] items-center gap-2 border border-white bg-white px-4 text-sm font-medium text-[var(--red)] transition-[transform,box-shadow,opacity] duration-150 hover:translate-x-px hover:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-x-0 disabled:hover:translate-y-0"
            aria-label="Bagikan kelas"
          >
            <Share2 size={15} aria-hidden="true" />
            Bagikan kelas
          </button>
          <button
            type="button"
            onClick={onAtur}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[color:rgba(255,255,255,0.9)] bg-transparent px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[rgba(255,255,255,0.12)]"
            aria-label="Atur identitas kelas"
          >
            <Settings2 size={15} aria-hidden="true" />
            Atur kelas
          </button>
          {!configured ? (
            <p className="flex items-center text-xs text-white/90">
              Atur nama kelas, prodi, dan fakultas dulu.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
