import type { AlertSeverity, LogLevel, ServerStatus, ServiceStatus, Tone } from "@/types";

export interface ToneStyle {
  text: string;
  bg: string;
  border: string;
  dot: string;
  bar: string;
}

export const TONE: Record<Tone, ToneStyle> = {
  ok: { text: "text-ok", bg: "bg-ok/10", border: "border-ok/30", dot: "bg-ok", bar: "bg-ok" },
  warn: { text: "text-warn", bg: "bg-warn/10", border: "border-warn/30", dot: "bg-warn", bar: "bg-warn" },
  crit: { text: "text-crit", bg: "bg-crit/10", border: "border-crit/30", dot: "bg-crit", bar: "bg-crit" },
  info: { text: "text-accent", bg: "bg-accent/10", border: "border-accent/30", dot: "bg-accent", bar: "bg-accent" },
  neutral: { text: "text-muted", bg: "bg-muted/10", border: "border-muted/30", dot: "bg-muted", bar: "bg-muted" },
};

export const serverTone = (s: ServerStatus): Tone =>
  s === "healthy" ? "ok" : s === "warning" ? "warn" : s === "critical" ? "crit" : "neutral";

export const serviceTone = (s: ServiceStatus): Tone =>
  s === "operational" ? "ok" : s === "degraded" ? "warn" : "crit";

export const severityTone = (s: AlertSeverity): Tone =>
  s === "critical" ? "crit" : s === "warning" ? "warn" : "info";

export const levelTone = (l: LogLevel): Tone =>
  l === "ERROR" ? "crit" : l === "WARNING" ? "warn" : l === "INFO" ? "info" : "neutral";

/** Tone of a usage percentage against warn/crit boundaries. */
export const usageTone = (v: number, warn: number, crit: number): Tone =>
  v >= crit ? "crit" : v >= warn ? "warn" : "ok";

