import { create } from "zustand";
import { DETAIL_WINDOW_MS, MAX_POINTS, MINUTE, RETENTION_MS } from "@/constants";
import { bucketAverage } from "@/lib/series";
import { seedHistory, setLiveState } from "@/services/metricsEngine";
import type { MetricPoint } from "@/types";

interface MetricsState {
  history: MetricPoint[];
  push: (point: MetricPoint) => void;
}

const seeded = seedHistory(Date.now());
setLiveState(seeded.state);

/** Rolls up old data to one-minute buckets so memory stays bounded. */
function compact(history: MetricPoint[], now: number): MetricPoint[] {
  const cutoff = now - DETAIL_WINDOW_MS;
  const idx = history.findIndex((p) => p.t >= cutoff);
  if (idx <= 0) return history;
  return [...bucketAverage(history.slice(0, idx), MINUTE), ...history.slice(idx)];
}

export const useMetricsStore = create<MetricsState>()((set) => ({
  history: seeded.history,
  push: (point) =>
    set((s) => {
      const minT = point.t - RETENTION_MS;
      let start = 0;
      while (start < s.history.length && (s.history[start] as MetricPoint).t < minT) start += 1;
      let next = [...s.history.slice(start), point];
      if (next.length > MAX_POINTS) next = compact(next, point.t);
      return { history: next };
    }),
}));

