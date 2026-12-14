import { memo } from "react";
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Clock, Cpu, Gauge, HeartPulse, MemoryStick, Network, Server, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Sparkline } from "@/components/charts/Sparkline";
import { StatusDot } from "@/components/ui/Badge";
import { useTimeRange } from "@/hooks/useRangeSeries";
import { formatSigned } from "@/lib/format";
import type { KpiData, KpiId } from "@/lib/kpi";
import { TONE } from "@/lib/tone";
import { cn } from "@/utils/cn";

const ICONS: Record<KpiId, LucideIcon> = {
  total: Server,
  rps: Activity,
  rt: Clock,
  cpu: Cpu,
  mem: MemoryStick,
  net: Network,
  err: Gauge,
  users: Users,
  uptime: Server,
  health: HeartPulse,
};

const TONE_LABEL = { ok: "Normal", warn: "Warning", crit: "Critical", info: "Info", neutral: "Idle" } as const;

export const KpiCard = memo(function KpiCard({ kpi }: { kpi: KpiData }) {
  const range = useTimeRange();
  const Icon = ICONS[kpi.id];
  const tone = TONE[kpi.tone];
  const TrendIcon = kpi.trend === "up" ? ArrowUpRight : kpi.trend === "down" ? ArrowDownRight : ArrowRight;
  const changeColor = kpi.sentiment === "good" ? "text-ok" : kpi.sentiment === "bad" ? "text-crit" : "text-muted";

  const compactUnit = kpi.unit === "%" || kpi.unit === "/100";

  return (
    <article
      aria-label={`${kpi.label}: ${kpi.value}${kpi.unit}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-accent/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted">
          <Icon size={14} className="shrink-0" />
          <span className="truncate">{kpi.label}</span>
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-muted" title={`Status: ${TONE_LABEL[kpi.tone]}`}>
          <StatusDot tone={kpi.tone} pulse={kpi.tone === "crit"} />
          <span className={cn("hidden 2xl:inline", tone.text)}>{TONE_LABEL[kpi.tone]}</span>
        </span>
      </div>

      <div className={cn("tabular mt-2 flex items-baseline", compactUnit ? "gap-0.5" : "gap-1")}>
        <span className="text-2xl font-semibold leading-none text-ink">{kpi.value}</span>
        {kpi.unit ? <span className="text-xs text-muted">{kpi.unit}</span> : null}
      </div>

      <div className="mt-1.5 flex items-center gap-2 text-xs">
        <span className={cn("tabular inline-flex items-center gap-0.5 font-medium", changeColor)}>
          <TrendIcon size={13} />
          {formatSigned(kpi.change)}
        </span>
        <span className="truncate text-muted">vs prev {range.short}</span>
      </div>

      <Sparkline data={kpi.spark} className={cn("mt-2", tone.text)} />

      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted">
        <span className="truncate">{kpi.hint}</span>
      </div>
      <div className="tabular truncate text-[11px] text-muted/80">Prev: {kpi.previous}</div>
    </article>
  );
});

