import type { ArsipStats } from "@/lib/stats";

export function StatsSummary({ stats }: { stats: ArsipStats }) {
  const items = [
    { label: "Entri", value: stats.total, tone: "blue" },
    { label: "Mata kuliah", value: stats.courses, tone: "purple" },
    { label: "Tugas", value: stats.tugas, tone: "red" },
  ] as const;

  return (
    <div className="grid grid-cols-3 border-[1.5px] border-strong shadow-[4px_4px_0_var(--line)]">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`tone-${item.tone} border-t-[3px] border-t-[color:var(--tone)] p-3 sm:p-4 ${
            index === 0 ? "" : "border-l border-line"
          }`}
        >
          <p className="mono-label block text-[9px] leading-tight">{item.label}</p>
          <p className="mt-1 text-2xl font-semibold leading-none tabular-nums">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
