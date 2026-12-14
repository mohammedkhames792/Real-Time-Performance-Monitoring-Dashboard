import { useMemo } from "react";
import { TIME_RANGES } from "@/constants";
import { between, bucketAverage } from "@/lib/series";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useMetricsStore } from "@/stores/metricsStore";
import type { MetricPoint, TimeRangeOption } from "@/types";

export function useTimeRange(): TimeRangeOption {
  const key = useDashboardStore((s) => s.timeRange);
  return TIME_RANGES.find((r) => r.key === key) ?? (TIME_RANGES[0] as TimeRangeOption);
}

/** Metric history for the globally selected time range, bucketed for charting. */
export function useRangeSeries(): { data: MetricPoint[]; range: TimeRangeOption } {
  const history = useMetricsStore((s) => s.history);
  const range = useTimeRange();
  return useMemo(() => {
    const last = history[history.length - 1];
    if (!last) return { data: [], range };
    const window = between(history, last.t - range.ms, last.t);
    return { data: bucketAverage(window, Math.max(3000, range.ms / 100)), range };
  }, [history, range]);
}

