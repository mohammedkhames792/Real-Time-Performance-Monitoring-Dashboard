import { useMemo } from "react";
import { useTimeRange } from "@/hooks/useRangeSeries";
import { computeKpis } from "@/lib/kpi";
import type { KpiData } from "@/lib/kpi";
import { useMetricsStore } from "@/stores/metricsStore";

export function useKpis(): KpiData[] {
  const history = useMetricsStore((s) => s.history);
  const range = useTimeRange();
  return useMemo(() => computeKpis(history, range.ms), [history, range]);
}

