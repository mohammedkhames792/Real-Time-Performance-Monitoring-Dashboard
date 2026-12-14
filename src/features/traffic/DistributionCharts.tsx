import { useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import { COLORS } from "@/constants";
import { useChartTheme } from "@/hooks/useChartTheme";
import { formatInt } from "@/lib/format";
import type { Slice } from "@/lib/traffic";

const PALETTE = [COLORS.accent, COLORS.cyan, COLORS.success, COLORS.warning, COLORS.pink, COLORS.violet, COLORS.sky, "#94A3B8", "#FB923C", "#2DD4BF"];

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--ink)",
} as const;

export function DonutCard({ title, subtitle, data, unit }: { title: string; subtitle: string; data: Slice[]; unit: string }) {
  const [active, setActive] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const focus = active !== null ? data[active] : null;

  return (
    <Card className="flex flex-col">
      <CardHeader title={title} subtitle={subtitle} />
      <div className="flex flex-1 flex-col items-center gap-4 p-4 sm:flex-row">
        <div className="relative h-44 w-44 shrink-0" role="img" aria-label={`${title} donut chart`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={54}
                outerRadius={80}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={false}
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                {data.map((d, i) => (
                  <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} fillOpacity={active === null || active === i ? 1 : 0.35} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="tabular text-lg font-semibold text-ink">{focus ? `${focus.pct.toFixed(1)}%` : formatInt(total)}</span>
            <span className="max-w-24 truncate text-[11px] text-muted">{focus ? focus.name : unit}</span>
          </div>
        </div>
        <ul className="w-full min-w-0 flex-1 space-y-1.5">
          {data.map((d, i) => (
            <li
              key={d.name}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className="flex items-center justify-between gap-3 rounded-md px-2 py-1 text-xs hover:bg-surface2"
            >
              <span className="flex min-w-0 items-center gap-2 text-ink">
                <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: PALETTE[i % PALETTE.length] }} />
                <span className="truncate">{d.name}</span>
              </span>
              <span className="tabular text-muted">
                {formatInt(d.value)} · {d.pct.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function BarCard({ title, subtitle, data, unit }: { title: string; subtitle: string; data: Slice[]; unit: string }) {
  const theme = useChartTheme();
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <div className="px-2 pb-3 pt-2" style={{ height: Math.max(220, data.length * 30 + 20) }} role="img" aria-label={`${title} bar chart`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fill: theme.tick, fontSize: 11 }}
              stroke="transparent"
              interval={0}
            />
            <Tooltip
              cursor={{ fill: theme.grid }}
              contentStyle={tooltipStyle}
              itemStyle={{ color: "var(--ink)" }}
              labelStyle={{ color: "var(--ink)" }}
              formatter={(v) => [`${formatInt(Number(v))} ${unit}`, ""]}
            />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={14} isAnimationActive={false}>
              {data.map((d, i) => (
                <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

