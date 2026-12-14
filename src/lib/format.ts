import { format } from "date-fns";

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const formatCompact = (v: number): string => compact.format(v);
export const formatInt = (v: number): string => int.format(v);
export const formatPct = (v: number, digits = 1): string => `${v.toFixed(digits)}%`;
export const formatMs = (v: number): string =>
  v >= 1000 ? `${(v / 1000).toFixed(2)}s` : `${Math.round(v)}ms`;
export const formatMbps = (v: number): string =>
  v >= 1000 ? `${(v / 1000).toFixed(2)} Gbps` : `${v.toFixed(0)} Mbps`;
export const formatGb = (v: number): string => `${v.toFixed(1)} GB`;

export const formatDuration = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
};

export const formatClock = (t: number): string => format(t, "HH:mm:ss");
export const formatClockMs = (t: number): string => format(t, "HH:mm:ss.SSS");
export const formatDateTime = (t: number): string => format(t, "MMM d, HH:mm:ss");
export const formatSigned = (v: number, digits = 1): string =>
  `${v > 0 ? "+" : ""}${v.toFixed(digits)}%`;

