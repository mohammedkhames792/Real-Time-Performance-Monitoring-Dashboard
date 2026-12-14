import { METRIC_KEYS } from "@/constants";
import type { MetricPoint } from "@/types";

/** Averages points into fixed time buckets (keeps only non-empty buckets). */
export function bucketAverage(points: readonly MetricPoint[], ms: number): MetricPoint[] {
  const out: MetricPoint[] = [];
  let key = Number.NaN;
  let n = 0;
  let acc: Record<string, number> = {};

  const flush = () => {
    if (n === 0) return;
    const row: Record<string, number> = {};
    for (const k of METRIC_KEYS) row[k] = (acc[k] ?? 0) / n;
    out.push(row as unknown as MetricPoint);
  };

  for (const p of points) {
    const k = Math.floor(p.t / ms);
    if (k !== key) {
      flush();
      key = k;
      n = 0;
      acc = {};
    }
    n += 1;
    for (const f of METRIC_KEYS) acc[f] = (acc[f] ?? 0) + p[f];
  }
  flush();
  return out;
}

/** Points with from <= t <= to (input must be sorted ascending). */
export function between(points: readonly MetricPoint[], from: number, to: number): MetricPoint[] {
  let end = points.length;
  while (end > 0 && (points[end - 1] as MetricPoint).t > to) end -= 1;
  let start = end;
  while (start > 0 && (points[start - 1] as MetricPoint).t >= from) start -= 1;
  return points.slice(start, end);
}

export const average = (points: readonly MetricPoint[], key: keyof MetricPoint): number =>
  points.length === 0 ? 0 : points.reduce((s, p) => s + p[key], 0) / points.length;

export const peak = (points: readonly MetricPoint[], key: keyof MetricPoint): number =>
  points.reduce((m, p) => Math.max(m, p[key]), 0);

/** Integrates rps over time to estimate total requests handled in [from, to]. */
export function totalRequests(points: readonly MetricPoint[], from: number, to: number): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const p = points[i] as MetricPoint;
    if (p.t < from || p.t > to) continue;
    total += (p.rps * (p.t - (points[i - 1] as MetricPoint).t)) / 1000;
  }
  return total;
}

