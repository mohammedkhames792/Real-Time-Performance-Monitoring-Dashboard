import { KpiCard } from "@/features/overview/KpiCard";
import { useKpis } from "@/hooks/useKpis";

export function KpiGrid() {
  const kpis = useKpis();
  return (
    <section aria-label="Key metrics" className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {kpis.map((k) => (
        <KpiCard key={k.id} kpi={k} />
      ))}
    </section>
  );
}

