"use client";

import { canEdit } from "@/lib/permissions";
import { getArsipStats } from "@/lib/stats";
import { useArsip } from "@/hooks/useArsip";
import { useRole } from "@/hooks/useRole";
import { PageTitle } from "@/components/ui/PageTitle";
import { StatsSummary } from "@/components/pengelola/StatsSummary";
import { FileStoragePanel } from "@/components/pengelola/FileStoragePanel";
import { DangerZone } from "@/components/pengelola/DangerZone";
import { PengelolaGate } from "@/components/pengelola/PengelolaGate";
import { PageLoading } from "@/components/ui/PageLoading";

export default function PengelolaPage() {
  const { isReady, data } = useArsip();
  const { peran } = useRole();

  if (!isReady) return <PageLoading />;

  if (!canEdit(peran)) {
    return (
      <div className="space-y-4">
        <PageTitle title="Pengelola" />
        <PengelolaGate />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Pengelola" />

      <FileStoragePanel />

      <DangerZone />

      {data ? (
        <section aria-label="Ringkasan">
          <h2 className="mb-2 text-sm font-semibold">Ringkasan</h2>
          <StatsSummary stats={getArsipStats(data)} />
        </section>
      ) : null}
    </div>
  );
}
