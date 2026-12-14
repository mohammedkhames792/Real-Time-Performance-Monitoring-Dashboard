import { TimeSeriesChart } from "@/components/charts/TimeSeriesChart";
import type { SeriesDef, Threshold } from "@/components/charts/TimeSeriesChart";
import { ProgressBar } from "@/components/ui/Misc";
import { COLORS, THRESHOLDS } from "@/constants";
import { formatCompact, formatMbps, formatMs, formatPct } from "@/lib/format";
import { average, peak } from "@/lib/series";
import { useTimeRange } from "@/hooks/useRangeSeries";
import type { MetricKey, MetricPoint } from "@/types";

const REQUEST_SERIES: SeriesDef[] = [
  { key: "rps", label: "Incoming", color: COLORS.accent, type: "area" },
  { key: "okRps", label: "Successful", color: COLORS.success },
  { key: "failRps", label: "Failed", color: COLORS.critical },
];

export function RequestsChart() {
  return (
    <TimeSeriesChart
      title="Requests Over Time"
      series={REQUEST_SERIES}
      leftLabel="Requests / sec"
      fmt={(_k, v) => `${v.toFixed(v < 10 ? 1 : 0)} /s`}
      axisFmt={(v) => formatCompact(v)}
    />
  );
}

const LATENCY_SERIES: SeriesDef[] = [
  { key: "avgRt", label: "Average", color: COLORS.accent },
  { key: "p95", label: "P95", color: COLORS.warning },
  { key: "p99", label: "P99", color: COLORS.critical },
  { key: "minRt", label: "Min", color: COLORS.success, dashed: true },
  { key: "maxRt", label: "Max", color: COLORS.violet, dashed: true, hidden: true },
];

export function LatencyChart() {
  return (
    <TimeSeriesChart
      title="Response Time"
      series={LATENCY_SERIES}
      leftLabel="Latency (ms)"
      fmt={(_k, v) => formatMs(v)}
      axisFmt={(v) => String(Math.round(v))}
      thresholds={[{ value: THRESHOLDS.rtCrit, label: "500ms SLO", color: COLORS.warning }]}
    />
  );
}

const CPU_SERIES: SeriesDef[] = [{ key: "cpu", label: "CPU utilization", color: COLORS.cyan, type: "area" }];
const CPU_THRESHOLDS: Threshold[] = [
  { value: THRESHOLDS.cpuWarn, label: "Warning 70%", color: COLORS.warning },
  { value: THRESHOLDS.cpuAlert, label: "Alert 85%", color: COLORS.critical },
];

export function CpuChart() {
  return (
    <TimeSeriesChart
      title="CPU Usage"
      series={CPU_SERIES}
      leftLabel="Utilization (%)"
      leftDomain={[0, 100]}
      fmt={(_k, v) => formatPct(v)}
      thresholds={CPU_THRESHOLDS}
      footer={(d) => <Summary items={[["Average", formatPct(average(d, "cpu"))], ["Peak", formatPct(peak(d, "cpu"))]]} />}
    />
  );
}

const MEMORY_SERIES: SeriesDef[] = [
  { key: "memUsedGb", label: "Used (GB)", color: COLORS.violet, type: "area", stackId: "mem" },
  { key: "memAvailGb", label: "Available (GB)", color: COLORS.sky, type: "area", stackId: "mem" },
  { key: "memPct", label: "Utilization %", color: COLORS.warning, axis: "right", dashed: true },
];

export function MemoryChart() {
  return (
    <TimeSeriesChart
      title="Memory Usage"
      series={MEMORY_SERIES}
      leftLabel="Memory (GB)"
      rightLabel="Utilization (%)"
      leftDomain={[0, 64]}
      rightDomain={[0, 100]}
      fmt={(k: MetricKey, v) => (k === "memPct" ? formatPct(v) : `${v.toFixed(1)} GB`)}
      thresholds={[{ value: THRESHOLDS.memCritical, label: "Critical 90%", color: COLORS.critical, axis: "right" }]}
    />
  );
}

const NETWORK_SERIES: SeriesDef[] = [
  { key: "netIn", label: "Incoming", color: COLORS.success, type: "area" },
  { key: "netOut", label: "Outgoing", color: COLORS.accent, type: "area" },
  { key: "bandwidthPct", label: "Bandwidth %", color: COLORS.warning, axis: "right", dashed: true },
];

export function NetworkChart() {
  return (
    <TimeSeriesChart
      title="Network Traffic"
      series={NETWORK_SERIES}
      leftLabel="Throughput (Mbps)"
      rightLabel="Bandwidth (%)"
      rightDomain={[0, 100]}
      fmt={(k: MetricKey, v) => (k === "bandwidthPct" ? formatPct(v) : formatMbps(v))}
      axisFmt={(v) => String(Math.round(v))}
    />
  );
}

const ERROR_SERIES: SeriesDef[] = [
  { key: "errorRate", label: "Error rate %", color: COLORS.critical, type: "area" },
  { key: "failRps", label: "Failed req/s", color: COLORS.warning, axis: "right", dashed: true },
];

function SuccessSplit({ data }: { data: MetricPoint[] }) {
  const ok = average(data, "okRps");
  const fail = average(data, "failRps");
  const total = ok + fail || 1;
  const successPct = (ok / total) * 100;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-muted">
          Successful vs failed requests <span className="text-ink">(range average)</span>
        </span>
        <span className="tabular text-muted">
          <span className="text-ok">{formatPct(successPct, 2)}</span> / <span className="text-crit">{formatPct(100 - successPct, 2)}</span>
        </span>
      </div>
      <ProgressBar value={successPct} tone="ok" className="bg-crit/70" />
    </div>
  );
}

export function ErrorChart() {
  const range = useTimeRange();
  return (
    <TimeSeriesChart
      title="Error Rate"
      subtitle={`${range.label} · alert threshold ${THRESHOLDS.errAlert}% · simulated data`}
      series={ERROR_SERIES}
      leftLabel="Error rate (%)"
      rightLabel="Failed req/s"
      fmt={(k: MetricKey, v) => (k === "errorRate" ? formatPct(v, 2) : `${v.toFixed(1)} /s`)}
      thresholds={[{ value: THRESHOLDS.errAlert, label: "Alert 5%", color: COLORS.critical }]}
      footer={(d) => <SuccessSplit data={d} />}
    />
  );
}

const USER_SERIES: SeriesDef[] = [{ key: "activeUsers", label: "Active users", color: COLORS.pink, type: "area" }];

export function UsersChart() {
  return (
    <TimeSeriesChart
      title="Active Users"
      series={USER_SERIES}
      leftLabel="Users"
      fmt={(_k, v) => Math.round(v).toLocaleString()}
      axisFmt={(v) => formatCompact(v)}
    />
  );
}

function Summary({ items }: { items: [string, string][] }) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
      {items.map(([k, v]) => (
        <div key={k} className="flex gap-1.5">
          <dt className="text-muted">{k}</dt>
          <dd className="tabular font-medium text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

