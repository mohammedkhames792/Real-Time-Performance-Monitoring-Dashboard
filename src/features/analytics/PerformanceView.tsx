import { useMemo } from "react";
import { PageHeader, StatTile } from "@/components/ui/Misc";
import {
  CpuChart,
  ErrorChart,
  LatencyChart,
  MemoryChart,
  NetworkChart,
  RequestsChart,
} from "@/features/analytics/charts";
import { useRangeSeries } from "@/hooks/useRangeSeries";
import { formatInt, formatMs, formatPct } from "@/lib/format";
import { average, peak } from "@/lib/series";

function RangeSummary() {
  const { data, range } = useRangeSeries();
  const stats = useMemo(
    () => ({
      avgRps: average(data, "rps"),
      peakRps: peak(data, "rps"),
      avgRt: average(data, "avgRt"),
      peakP99: peak(data, "p99"),
      peakCpu: peak(data, "cpu"),
      avgErr: average(data, "errorRate"),
    }),
    [data]
  );
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <StatTile label="Avg throughput" value={`${formatInt(stats.avgRps)}/s`} hint={range.label} />
      <StatTile label="Peak throughput" value={`${formatInt(stats.peakRps)}/s`} hint={range.label} />
      <StatTile label="Avg latency" value={formatMs(stats.avgRt)} tone={stats.avgRt > 250 ? "warn" : "ok"} hint="mean of range" />
      <StatTile label="Peak P99" value={formatMs(stats.peakP99)} tone={stats.peakP99 > 1500 ? "crit" : "neutral"} hint="worst bucket" />
      <StatTile label="Peak CPU" value={formatPct(stats.peakCpu)} tone={stats.peakCpu > 85 ? "crit" : stats.peakCpu > 70 ? "warn" : "ok"} hint="cluster average" />
      <StatTile label="Avg error rate" value={formatPct(stats.avgErr, 2)} tone={stats.avgErr > 1 ? "warn" : "ok"} hint="mean of range" />
    </div>
  );
}

export function PerformanceView() {
  return (
    <div>
      <PageHeader
        title="Performance Analytics"
        description="Interactive time-series for traffic, latency and resources. Click legend items to toggle series; hover for exact values."
      />
      <RangeSummary />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RequestsChart />
        <LatencyChart />
        <CpuChart />
        <MemoryChart />
        <NetworkChart />
        <ErrorChart />
      </div>
    </div>
  );
}

