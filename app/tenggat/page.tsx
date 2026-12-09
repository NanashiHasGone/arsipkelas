"use client";

import { DEADLINE_GROUPS, groupDeadlines } from "@/lib/deadline";
import { useArsip } from "@/hooks/useArsip";
import { PageTitle } from "@/components/ui/PageTitle";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { DeadlineRow } from "@/components/tenggat/DeadlineRow";
import { NotifyButton } from "@/components/tenggat/NotifyButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoading } from "@/components/ui/PageLoading";

const ACTIVE_KEYS = ["terlewat", "hariIni", "mingguIni", "nanti"] as const;

export default function TenggatPage() {
  const { isReady, data, entries, courses, progress, now } = useArsip();

  if (!isReady) return <PageLoading />;

  if (!data) {
    return (
      <div className="space-y-4">
        <PageTitle title="Tenggat" />
        <EmptyState title="Belum ada tugas bertenggat." />
      </div>
    );
  }

  const tasks = entries.filter((entry) => entry.jenis === "tugas");
  const denganTenggat = tasks.filter((entry) => entry.tenggat);
  const tanpaTenggat = tasks.length - denganTenggat.length;
  const buckets = groupDeadlines(entries, progress, now);
  const courseMap = new Map(courses.map((course) => [course.id, course]));
  const totalAktif = ACTIVE_KEYS.reduce((sum, key) => sum + buckets[key].length, 0);

  return (
    <div className="space-y-5">
      <PageTitle title="Tenggat" meta={`${denganTenggat.length} tugas`} />
      <NotifyButton />

      {denganTenggat.length === 0 ? (
        <EmptyState title="Belum ada tugas bertenggat." />
      ) : (
        <>
          {tanpaTenggat > 0 ? (
            <p className="text-xs text-muted">
              {tanpaTenggat} tugas belum punya tenggat dan tidak masuk daftar ini.
            </p>
          ) : null}

          {ACTIVE_KEYS.map((key) => {
            const list = buckets[key];
            if (list.length === 0) return null;
            const group = DEADLINE_GROUPS.find((item) => item.key === key);
            return (
              <section key={key}>
                <SectionTitle title={group?.title ?? key} count={list.length} />
                <div>
                  {list.map((entry, index) => (
                    <DeadlineRow
                      key={entry.id}
                      entry={entry}
                      course={courseMap.get(entry.courseId)}
                      status={progress[entry.id] ?? "belum"}
                      index={index}
                    />
                  ))}
                </div>
              </section>
            );
          })}

          {totalAktif === 0 ? (
            <p className="border-b border-line py-4 text-sm text-muted">
              Tidak ada tugas aktif. Tugas berstatus sudah ada di bawah.
            </p>
          ) : null}

          {buckets.selesai.length > 0 ? (
            <details className="border-t border-line pt-3">
              <summary className="flex items-center justify-between py-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
                  Sudah
                </span>
                <span className="font-mono text-[10px] text-muted">{buckets.selesai.length}</span>
              </summary>
              <div className="mt-2">
                {buckets.selesai.map((entry, index) => (
                  <DeadlineRow
                    key={entry.id}
                    entry={entry}
                    course={courseMap.get(entry.courseId)}
                    status={progress[entry.id] ?? "belum"}
                    index={index}
                  />
                ))}
              </div>
            </details>
          ) : null}
        </>
      )}
    </div>
  );
}
