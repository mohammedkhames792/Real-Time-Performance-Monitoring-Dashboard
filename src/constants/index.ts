import type { MetricPoint, TimeRangeOption, WidgetId } from "@/types";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const TIME_RANGES: TimeRangeOption[] = [
  { key: "5m", label: "Last 5 minutes", short: "5m", ms: 5 * MINUTE },
  { key: "15m", label: "Last 15 minutes", short: "15m", ms: 15 * MINUTE },
  { key: "30m", label: "Last 30 minutes", short: "30m", ms: 30 * MINUTE },
  { key: "1h", label: "Last 1 hour", short: "1h", ms: HOUR },
  { key: "6h", label: "Last 6 hours", short: "6h", ms: 6 * HOUR },
  { key: "24h", label: "Last 24 hours", short: "24h", ms: DAY },
];

/** History is retained for 48h so the previous 24h window is always comparable. */
export const RETENTION_MS = 2 * DAY + 5 * MINUTE;
export const MAX_POINTS = 4500;
export const DETAIL_WINDOW_MS = 30 * MINUTE;

export const MEM_TOTAL_GB = 64;
export const NET_CAPACITY_MBPS = 1000;

export const INTERVAL_OPTIONS = [
  { value: 1000, label: "1s" },
  { value: 2000, label: "2s" },
  { value: 5000, label: "5s" },
  { value: 10000, label: "10s" },
];

export const DEFAULT_INTERVAL_MS = 2000;
export const SYSTEM_BOOT_TS = Date.now() - (41 * DAY + 6 * HOUR);

export const METRIC_KEYS: (keyof MetricPoint)[] = [
  "t",
  "rps",
  "okRps",
  "failRps",
  "avgRt",
  "minRt",
  "maxRt",
  "p95",
  "p99",
  "cpu",
  "memUsedGb",
  "memAvailGb",
  "memPct",
  "netIn",
  "netOut",
  "bandwidthPct",
  "errorRate",
  "activeUsers",
  "availability",
  "health",
];

export const THRESHOLDS = {
  cpuWarn: 70,
  cpuAlert: 85,
  memWarn: 75,
  memCritical: 90,
  errWarn: 1,
  errAlert: 5,
  rtWarn: 250,
  rtCrit: 500,
  p99Alert: 1500,
};

export const WIDGETS: { id: WidgetId; label: string }[] = [
  { id: "kpis", label: "Key metric cards" },
  { id: "requests", label: "Requests over time" },
  { id: "latency", label: "Response time" },
  { id: "cpu", label: "CPU usage" },
  { id: "memory", label: "Memory usage" },
  { id: "network", label: "Network traffic" },
  { id: "errors", label: "Error rate" },
  { id: "servers", label: "Server summary" },
  { id: "alerts", label: "Recent alerts" },
  { id: "services", label: "Service health" },
];

export const DEFAULT_WIDGETS: Record<WidgetId, boolean> = {
  kpis: true,
  requests: true,
  latency: true,
  cpu: true,
  memory: true,
  network: true,
  errors: true,
  servers: true,
  alerts: true,
  services: true,
};

export const COLORS = {
  accent: "#6366F1",
  success: "#10B981",
  warning: "#F59E0B",
  critical: "#EF4444",
  cyan: "#22D3EE",
  violet: "#A78BFA",
  pink: "#F472B6",
  sky: "#38BDF8",
};

