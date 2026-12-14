import { SYSTEM_BOOT_TS, THRESHOLDS } from "@/constants";
import { formatCompact, formatDuration, formatInt, formatMbps } from "@/lib/format";
import { average, between, bucketAverage, peak, totalRequests } from "@/lib/series";
import { usageTone } from "@/lib/tone";
import type { MetricPoint, Tone } from "@/types";

export type KpiId =
  | "total"
  | "rps"
  | "rt"
  | "cpu"
  | "mem"
  | "net"
  | "err"
  | "users"
  | "uptime"
  | "health";

export interface KpiData {
  id: KpiId;
  label: string;
  value: string;
  unit: string;
  previous: string;
  change: number;
  trend: "up" | "down" | "flat";
  sentiment: "good" | "bad" | "neutral";
  tone: Tone;
  spark: number[];
  hint: string;
}

interface Spec {
  id: KpiId;
  label: string;
  unit: string;
  better: "up" | "down" | "none";
  get: (p: MetricPoint) => number;
  fmt: (v: number) => string;
  tone: (last: MetricPoint) => Tone;
  hint: (last: MetricPoint, win: MetricPoint[]) => string;
  mode?: "sum" | "avg";
}

const healthLabel = (v: number) => (v >= 90 ? "Healthy" : v >= 70 ? "Degraded" : "Critical");

const SPECS: Spec[] = [
  {
    id: "total",
    label: "Total Requests",
    unit: "",
    better: "none",
    mode: "sum",
    get: (p) => p.rps,
    fmt: formatCompact,
    tone: () => "ok",
    hint: (l) => `${formatCompact(l.rps * 60)} req/min now`,
  },
  {
    id: "rps",
    label: "Requests / sec",
    unit: "req/s",
    better: "none",
    get: (p) => p.rps,
    fmt: formatInt,
    tone: (l) => (l.rps > 1300 ? "warn" : "ok"),
    hint: (_l, w) => `Peak ${formatInt(peak(w, "rps"))} req/s`,
  },
  {
    id: "rt",
    label: "Avg Response Time",
    unit: "ms",
    better: "down",
    get: (p) => p.avgRt,
    fmt: (v) => v.toFixed(0),
    tone: (l) => usageTone(l.avgRt, THRESHOLDS.rtWarn, THRESHOLDS.rtCrit),
    hint: (l) => `P95 ${Math.round(l.p95)}ms · P99 ${Math.round(l.p99)}ms`,
  },
  {
    id: "cpu",
    label: "CPU Usage",
    unit: "%",
    better: "down",
    get: (p) => p.cpu,
    fmt: (v) => v.toFixed(1),
    tone: (l) => usageTone(l.cpu, THRESHOLDS.cpuWarn, THRESHOLDS.cpuAlert),
    hint: (_l, w) => `Peak ${peak(w, "cpu").toFixed(1)}%`,
  },
  {
    id: "mem",
    label: "Memory Usage",
    unit: "%",
    better: "down",
    get: (p) => p.memPct,
    fmt: (v) => v.toFixed(1),
    tone: (l) => usageTone(l.memPct, THRESHOLDS.memWarn, THRESHOLDS.memCritical),
    hint: (l) => `${l.memUsedGb.toFixed(1)} / ${(l.memUsedGb + l.memAvailGb).toFixed(0)} GB`,
  },
  {
    id: "net",
    label: "Network Usage",
    unit: "",
    better: "none",
    get: (p) => p.netIn + p.netOut,
    fmt: formatMbps,
    tone: (l) => usageTone(l.bandwidthPct, 60, 85),
    hint: (l) => `↓ ${l.netIn.toFixed(0)} · ↑ ${l.netOut.toFixed(0)} Mbps`,
  },
  {
    id: "err",
    label: "Error Rate",
    unit: "%",
    better: "down",
    get: (p) => p.errorRate,
    fmt: (v) => v.toFixed(2),
    tone: (l) => usageTone(l.errorRate, THRESHOLDS.errWarn, THRESHOLDS.errAlert),
    hint: (l) => `${l.failRps.toFixed(1)} failed req/s`,
  },
  {
    id: "users",
    label: "Active Users",
    unit: "",
    better: "none",
    get: (p) => p.activeUsers,
    fmt: formatInt,
    tone: () => "ok",
    hint: (_l, w) => `Peak ${formatInt(peak(w, "activeUsers"))}`,
  },
  {
    id: "uptime",
    label: "System Uptime",
    unit: "%",
    better: "up",
    mode: "avg",
    get: (p) => p.availability,
    fmt: (v) => v.toFixed(3),
    tone: (l) => (l.availability >= 99.9 ? "ok" : l.availability >= 99 ? "warn" : "crit"),
    hint: (l) => `Up ${formatDuration((l.t - SYSTEM_BOOT_TS) / 1000)}`,
  },
  {
    id: "health",
    label: "System Health",
    unit: "/100",
    better: "up",
    get: (p) => p.health,
    fmt: (v) => v.toFixed(0),
    tone: (l) => (l.health >= 90 ? "ok" : l.health >= 70 ? "warn" : "crit"),
    hint: (l) => healthLabel(l.health),
  },
];

export function computeKpis(history: readonly MetricPoint[], rangeMs: number): KpiData[] {
  const last = history[history.length - 1];
  if (!last) return [];
  const now = last.t;
  const cur = between(history, now - rangeMs, now);
  const prev = between(history, now - 2 * rangeMs, now - rangeMs);
  const prevWindow = prev.length > 0 ? prev : cur;
  const spark = bucketAverage(cur, Math.max(1000, rangeMs / 40));

  return SPECS.map((spec): KpiData => {
    let current: number;
    let previous: number;
    if (spec.mode === "sum") {
      current = totalRequests(history, now - rangeMs, now);
      previous = prev.length > 0 ? totalRequests(history, now - 2 * rangeMs, now - rangeMs) : current;
    } else if (spec.mode === "avg") {
      current = average(cur, "availability");
      previous = average(prevWindow, "availability");
    } else {
      current = spec.get(last);
      previous = prevWindow.reduce((s, p) => s + spec.get(p), 0) / Math.max(1, prevWindow.length);
    }

    const change = previous === 0 ? 0 : ((current - previous) / previous) * 100;
    const trend = Math.abs(change) < 0.5 ? "flat" : change > 0 ? "up" : "down";
    const sentiment =
      trend === "flat" || spec.better === "none"
        ? "neutral"
        : (trend === "up") === (spec.better === "up")
          ? "good"
          : "bad";

    const unitSuffix =
      !spec.unit || spec.id === "net"
        ? ""
        : spec.unit === "%" || spec.unit === "/100"
          ? spec.unit
          : ` ${spec.unit}`;

    return {
      id: spec.id,
      label: spec.label,
      value: spec.fmt(current),
      unit: spec.unit,
      previous: `${spec.fmt(previous)}${unitSuffix}`,
      change,
      trend,
      sentiment,
      tone: spec.tone(last),
      spark: spark.map((p) => spec.get(p)),
      hint: spec.hint(last, cur),
    };
  });
}

