import { useMemo } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/Misc";
import { useTimeRange } from "@/hooks/useRangeSeries";
import { formatCompact, formatMs, formatPct } from "@/lib/format";
import { ENDPOINTS } from "@/lib/traffic";
import { serviceTone, usageTone } from "@/lib/tone";
import { useMetricsStore } from "@/stores/metricsStore";
import { useServicesStore } from "@/stores/servicesStore";
import { cn } from "@/utils/cn";

const METHOD_STYLE = {
  GET: "text-ok",
  POST: "text-accent",
  PUT: "text-warn",
  DELETE: "text-crit",
} as const;

export function EndpointsTable({ totalInRange }: { totalInRange: number }) {
  const range = useTimeRange();
  const last = useMetricsStore((s) => s.history[s.history.length - 1]);
  const rows = useMemo(() => {
    const rtScale = last ? last.avgRt / 170 : 1;
    const errScale = last ? last.errorRate / 0.4 : 1;
    return ENDPOINTS.map((e) => ({
      ...e,
      count: (totalInRange * e.share) / 100,
      ms: e.baseMs * rtScale,
      err: Math.min(40, e.baseErr * errScale),
    }));
  }, [last, totalInRange]);

  return (
    <Card>
      <CardHeader title="Most Requested Endpoints" subtitle={`${range.label} · simulated`} />
      <div className="overflow-x-auto px-4 pb-4 pt-3">
        <table className="w-full min-w-[480px] text-left text-xs">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th className="pb-2 font-medium">Endpoint</th>
              <th className="pb-2 text-right font-medium">Requests</th>
              <th className="pb-2 text-right font-medium">Avg latency</th>
              <th className="pb-2 text-right font-medium">Errors</th>
              <th className="w-28 pb-2 pl-4 font-medium">Share</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.path} className="border-b border-line last:border-0">
                <td className="py-2.5 font-mono">
                  <span className={cn("mr-2 font-semibold", METHOD_STYLE[r.method])}>{r.method}</span>
                  <span className="text-ink">{r.path}</span>
                </td>
                <td className="tabular py-2.5 text-right text-ink">{formatCompact(r.count)}</td>
                <td className="tabular py-2.5 text-right text-ink">{formatMs(r.ms)}</td>
                <td className={cn("tabular py-2.5 text-right", r.err >= 1 ? "text-warn" : "text-muted")}>{formatPct(r.err, 2)}</td>
                <td className="py-2.5 pl-4">
                  <ProgressBar value={(r.share / 24) * 100} tone="info" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function TopServices() {
  const services = useServicesStore((s) => s.services);
  const ranked = useMemo(
    () => [...services].sort((a, b) => b.uptimePct - a.uptimePct || a.responseMs / a.def.baseRt - b.responseMs / b.def.baseRt),
    [services]
  );
  return (
    <Card>
      <CardHeader title="Top Performing Services" subtitle="Ranked by uptime, then latency vs baseline" />
      <ol className="space-y-3 px-4 pb-4 pt-3">
        {ranked.map((s, i) => (
          <li key={s.def.id} className="flex items-center gap-3">
            <span className="tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface2 text-xs font-semibold text-muted">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm text-ink">{s.def.name}</span>
                <Badge tone={serviceTone(s.status)}>{s.status}</Badge>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <ProgressBar value={((s.uptimePct - 97) / 3) * 100} tone={usageTone(100 - s.uptimePct, 0.1, 1)} />
                <span className="tabular shrink-0 text-[11px] text-muted">
                  {formatPct(s.uptimePct, 3)} · {formatMs(s.responseMs)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

