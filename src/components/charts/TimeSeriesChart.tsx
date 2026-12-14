import { memo, useState } from "react";
import type { ReactNode } from "react";
import { format } from "date-fns";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useChartTheme } from "@/hooks/useChartTheme";
import { useRangeSeries } from "@/hooks/useRangeSeries";
import { formatDateTime } from "@/lib/format";
import type { MetricKey, MetricPoint } from "@/types";
import { cn } from "@/utils/cn";

export interface SeriesDef {
  key: MetricKey;
  label: string;
  color: string;
  type?: "line" | "area";
  axis?: "left" | "right";
  stackId?: string;
  hidden?: boolean;
  dashed?: boolean;
}

export interface Threshold {
  value: number;
  label: string;
  color: string;
  axis?: "left" | "right";
}

interface TimeSeriesChartProps {
  title: string;
  subtitle?: string;
  series: SeriesDef[];
  leftLabel: string;
  rightLabel?: string;
  leftDomain?: [number | "auto", number | "auto"];
  rightDomain?: [number | "auto", number | "auto"];
  thresholds?: Threshold[];
  height?: number;
  fmt?: (key: MetricKey, v: number) => string;
  axisFmt?: (v: number) => string;
  footer?: (data: MetricPoint[]) => ReactNode;
  actions?: ReactNode;
}

interface TooltipEntry {
  dataKey?: unknown;
  value?: unknown;
  color?: string;
}

function TooltipBody({
  active,
  payload,
  label,
  series,
  fmt,
}: {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: unknown;
  series: SeriesDef[];
  fmt: (key: MetricKey, v: number) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="min-w-44 rounded-lg border border-line bg-surface/95 p-2.5 text-xs shadow-xl backdrop-blur">
      <div className="mb-1.5 font-medium text-ink">{formatDateTime(Number(label))}</div>
      <ul className="space-y-1">
        {series.map((s) => {
          const entry = payload.find((p) => p.dataKey === s.key);
          if (!entry || typeof entry.value !== "number") return null;
          return (
            <li key={s.key} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="tabular font-medium text-ink">{fmt(s.key, entry.value)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TimeSeriesChartImpl({
  title,
  subtitle,
  series,
  leftLabel,
  rightLabel,
  leftDomain = [0, "auto"],
  rightDomain = [0, "auto"],
  thresholds = [],
  height = 240,
  fmt = (_k, v) => v.toFixed(1),
  axisFmt = (v) => String(Math.round(v * 10) / 10),
  footer,
  actions,
}: TimeSeriesChartProps) {
  const { data, range } = useRangeSeries();
  const theme = useChartTheme();
  const [hidden, setHidden] = useState<Set<string>>(
    () => new Set(series.filter((s) => s.hidden).map((s) => s.key))
  );

  const visible = series.filter((s) => !hidden.has(s.key));
  const hasLeft = visible.some((s) => (s.axis ?? "left") === "left");
  const hasRight = visible.some((s) => s.axis === "right");
  const activeThresholds = thresholds.filter((t) => ((t.axis ?? "left") === "right" ? hasRight : hasLeft));
  const latest = data[data.length - 1];
  const timeFmt = (t: number) => format(t, range.ms <= 15 * 60_000 ? "HH:mm:ss" : "HH:mm");

  const toggle = (key: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const axisTick = { fill: theme.tick, fontSize: 11 };
  const axisLabel = (value: string, angle: number) => ({
    value,
    angle,
    dx: angle === -90 ? -4 : angle === 90 ? 4 : 0,
    position: angle === 0 ? ("insideBottom" as const) : angle === -90 ? ("insideLeft" as const) : ("insideRight" as const),
    style: { fill: theme.tick, fontSize: 10, textAnchor: "middle" as const },
  });

  return (
    <Card className="flex flex-col">
      <CardHeader title={title} subtitle={subtitle ?? `${range.label} · simulated data`} actions={actions} />
      <div className="flex flex-wrap gap-1.5 px-4 pt-3" role="group" aria-label={`${title} series`}>
        {series.map((s) => {
          const off = hidden.has(s.key);
          return (
            <button
              key={s.key}
              type="button"
              aria-pressed={!off}
              onClick={() => toggle(s.key)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] transition-colors hover:border-accent/50",
                off ? "text-muted/60 line-through" : "text-ink"
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: off ? "transparent" : s.color, border: `1.5px solid ${s.color}` }} />
              {s.label}
              {!off && latest ? <span className="tabular text-muted">{fmt(s.key, latest[s.key])}</span> : null}
            </button>
          );
        })}
      </div>
      <div className="px-2 pb-2 pt-3" style={{ height }}>
        {visible.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line text-center">
            <p className="text-xs text-muted">All series are hidden</p>
            <Button size="sm" onClick={() => setHidden(new Set())}>
              Show all series
            </Button>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 6, right: hasRight ? 4 : 14, left: hasLeft ? 4 : 14, bottom: 18 }}>
              <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={timeFmt}
                tick={axisTick}
                stroke={theme.grid}
                minTickGap={56}
                height={46}
                label={{ ...axisLabel("Time", 0), offset: 0 }}
              />
              {hasLeft ? (
                <YAxis
                  yAxisId="left"
                  width={56}
                  domain={leftDomain}
                  tick={axisTick}
                  stroke={theme.grid}
                  tickFormatter={axisFmt}
                  label={axisLabel(leftLabel, -90)}
                />
              ) : null}
              {hasRight ? (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  width={52}
                  domain={rightDomain}
                  tick={axisTick}
                  stroke={theme.grid}
                  tickFormatter={axisFmt}
                  label={axisLabel(rightLabel ?? "", 90)}
                />
              ) : null}
              <Tooltip
                cursor={{ stroke: theme.cursor, strokeDasharray: "3 3" }}
                content={(p) => (
                  <TooltipBody
                    active={p.active}
                    payload={p.payload as readonly TooltipEntry[] | undefined}
                    label={p.label}
                    series={visible}
                    fmt={fmt}
                  />
                )}
              />
              {activeThresholds.map((t) => (
                <ReferenceLine
                  key={`${t.label}-${t.value}`}
                  yAxisId={t.axis ?? "left"}
                  y={t.value}
                  stroke={t.color}
                  strokeDasharray="5 4"
                  strokeOpacity={0.8}
                  label={{
                    value: t.label,
                    position: "insideTopRight",
                    fill: t.color,
                    fontSize: 10,
                    fontWeight: 500,
                    paintOrder: "stroke",
                    stroke: "var(--surface)",
                    strokeWidth: 4,
                    strokeLinejoin: "round",
                  }}
                />
              ))}
              {visible.map((s) =>
                s.type === "area" ? (
                  <Area
                    key={s.key}
                    yAxisId={s.axis ?? "left"}
                    dataKey={s.key}
                    name={s.label}
                    type="monotone"
                    stroke={s.color}
                    fill={s.color}
                    fillOpacity={0.16}
                    strokeWidth={1.8}
                    stackId={s.stackId}
                    dot={false}
                    activeDot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                ) : (
                  <Line
                    key={s.key}
                    yAxisId={s.axis ?? "left"}
                    dataKey={s.key}
                    name={s.label}
                    type="monotone"
                    stroke={s.color}
                    strokeWidth={1.8}
                    strokeDasharray={s.dashed ? "4 3" : undefined}
                    dot={false}
                    activeDot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                )
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
      {footer ? <div className="border-t border-line px-4 py-3">{footer(data)}</div> : null}
    </Card>
  );
}

export const TimeSeriesChart = memo(TimeSeriesChartImpl);
