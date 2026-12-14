import { format } from "date-fns";
import { toast } from "sonner";
import { TIME_RANGES } from "@/constants";
import { SERVICE_NAMES } from "@/constants/services";
import { downloadCsv, toCsv } from "@/lib/csv";
import { between } from "@/lib/series";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useLogsStore } from "@/stores/logsStore";
import { useMetricsStore } from "@/stores/metricsStore";
import { useServersStore } from "@/stores/serversStore";
import type { Alert, LogEntry, MetricPoint, Server } from "@/types";

const stamp = () => format(new Date(), "yyyyMMdd-HHmmss");
const iso = (t: number) => new Date(t).toISOString();
const r = (v: number, d = 2) => Number(v.toFixed(d));

function finish(name: string, csv: string, rows: number): void {
  if (rows === 0) {
    toast.warning("Nothing to export", { description: "The selected dataset is empty." });
    return;
  }
  downloadCsv(name, csv);
  toast.success(`Exported ${rows.toLocaleString()} rows`, { description: name });
}

export function exportMetrics(): void {
  const rangeKey = useDashboardStore.getState().timeRange;
  const range = TIME_RANGES.find((x) => x.key === rangeKey) ?? (TIME_RANGES[0] as (typeof TIME_RANGES)[number]);
  const history = useMetricsStore.getState().history;
  const last = history[history.length - 1];
  const rows = last ? between(history, last.t - range.ms, last.t) : [];
  const csv = toCsv<MetricPoint>(rows, [
    { header: "timestamp", value: (p) => iso(p.t) },
    { header: "requests_per_sec", value: (p) => r(p.rps) },
    { header: "successful_per_sec", value: (p) => r(p.okRps) },
    { header: "failed_per_sec", value: (p) => r(p.failRps) },
    { header: "avg_response_ms", value: (p) => r(p.avgRt) },
    { header: "min_response_ms", value: (p) => r(p.minRt) },
    { header: "max_response_ms", value: (p) => r(p.maxRt) },
    { header: "p95_ms", value: (p) => r(p.p95) },
    { header: "p99_ms", value: (p) => r(p.p99) },
    { header: "cpu_pct", value: (p) => r(p.cpu) },
    { header: "memory_used_gb", value: (p) => r(p.memUsedGb) },
    { header: "memory_available_gb", value: (p) => r(p.memAvailGb) },
    { header: "memory_pct", value: (p) => r(p.memPct) },
    { header: "network_in_mbps", value: (p) => r(p.netIn) },
    { header: "network_out_mbps", value: (p) => r(p.netOut) },
    { header: "bandwidth_pct", value: (p) => r(p.bandwidthPct) },
    { header: "error_rate_pct", value: (p) => r(p.errorRate, 3) },
    { header: "active_users", value: (p) => p.activeUsers },
    { header: "availability_pct", value: (p) => r(p.availability, 3) },
    { header: "health_score", value: (p) => r(p.health) },
  ]);
  finish(`simulated-metrics_${range.key}_${stamp()}.csv`, csv, rows.length);
}

export function exportServers(): void {
  const rows = useServersStore.getState().servers;
  const csv = toCsv<Server>(rows, [
    { header: "server_id", value: (s) => s.id },
    { header: "name", value: (s) => s.name },
    { header: "ip_address", value: (s) => s.ip },
    { header: "region", value: (s) => s.region },
    { header: "service", value: (s) => SERVICE_NAMES[s.serviceId] },
    { header: "status", value: (s) => s.status },
    { header: "cpu_pct", value: (s) => r(s.cpu, 1) },
    { header: "memory_pct", value: (s) => r(s.mem, 1) },
    { header: "disk_pct", value: (s) => r(s.disk, 1) },
    { header: "network_status", value: (s) => s.netStatus },
    { header: "network_in_mbps", value: (s) => r(s.netIn, 1) },
    { header: "network_out_mbps", value: (s) => r(s.netOut, 1) },
    { header: "booted_at", value: (s) => iso(s.bootedAt) },
  ]);
  finish(`simulated-servers_${stamp()}.csv`, csv, rows.length);
}

export function exportAlerts(): void {
  const rows = useAlertsStore.getState().alerts;
  const csv = toCsv<Alert>(rows, [
    { header: "alert_id", value: (a) => a.id },
    { header: "severity", value: (a) => a.severity },
    { header: "status", value: (a) => a.status },
    { header: "title", value: (a) => a.title },
    { header: "description", value: (a) => a.description },
    { header: "affected_services", value: (a) => a.services.map((s) => SERVICE_NAMES[s]).join("; ") },
    { header: "source", value: (a) => a.source },
    { header: "created_at", value: (a) => iso(a.createdAt) },
    { header: "acknowledged_at", value: (a) => (a.acknowledgedAt ? iso(a.acknowledgedAt) : "") },
    { header: "resolved_at", value: (a) => (a.resolvedAt ? iso(a.resolvedAt) : "") },
  ]);
  finish(`simulated-alerts_${stamp()}.csv`, csv, rows.length);
}

export function exportLogs(): void {
  const { logs, pending } = useLogsStore.getState();
  const rows = [...pending, ...logs];
  const csv = toCsv<LogEntry>(rows, [
    { header: "timestamp", value: (l) => iso(l.t) },
    { header: "level", value: (l) => l.level },
    { header: "service", value: (l) => l.service },
    { header: "host", value: (l) => l.host },
    { header: "request_id", value: (l) => l.requestId },
    { header: "message", value: (l) => l.message },
  ]);
  finish(`simulated-logs_${stamp()}.csv`, csv, rows.length);
}

