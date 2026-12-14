import { format } from "date-fns";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useChartTheme } from "@/hooks/useChartTheme";

export interface MiniSeries {
  key: string;
  label: string;
  color: string;
  fmt?: (v: number) => string;
}

interface MiniChartProps {
  data: Record<string, number>[];
  series: MiniSeries[];
  height?: number;
  domain?: [number | "auto", number | "auto"];
  yFmt?: (v: number) => string;
  label: string;
}

interface Entry {
  dataKey?: unknown;
  value?: unknown;
}

/** Compact multi-series area chart used in detail panels. */
export function MiniChart({ data, series, height = 170, domain = [0, "auto"], yFmt, label }: MiniChartProps) {
  const theme = useChartTheme();
  const tick = { fill: theme.tick, fontSize: 10 };
  return (
    <div style={{ height }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(t: number) => format(t, "HH:mm:ss")}
            tick={tick}
            stroke={theme.grid}
            minTickGap={48}
          />
          <YAxis width={40} domain={domain} tick={tick} stroke={theme.grid} tickFormatter={yFmt} />
          <Tooltip
            cursor={{ stroke: theme.cursor, strokeDasharray: "3 3" }}
            content={(p) => {
              const payload = p.payload as readonly Entry[] | undefined;
              if (!p.active || !payload?.length) return null;
              return (
                <div className="rounded-lg border border-line bg-surface/95 p-2 text-xs shadow-xl">
                  <div className="mb-1 font-medium text-ink">{format(Number(p.label), "HH:mm:ss")}</div>
                  {series.map((s) => {
                    const e = payload.find((x) => x.dataKey === s.key);
                    if (!e || typeof e.value !== "number") return null;
                    return (
                      <div key={s.key} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5 text-muted">
                          <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                          {s.label}
                        </span>
                        <span className="tabular text-ink">{s.fmt ? s.fmt(e.value) : e.value.toFixed(1)}</span>
                      </div>
                    );
                  })}
                </div>
              );
            }}
          />
          {series.map((s) => (
            <Area
              key={s.key}
              dataKey={s.key}
              type="monotone"
              stroke={s.color}
              fill={s.color}
              fillOpacity={0.12}
              strokeWidth={1.8}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

