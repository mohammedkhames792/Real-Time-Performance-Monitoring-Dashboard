import { Pause, Play, RefreshCw, Timer } from "lucide-react";
import { toast } from "sonner";
import { ExportMenu } from "@/components/layout/ExportMenu";
import { WidgetsMenu } from "@/components/layout/WidgetsMenu";
import { StatusDot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Inputs";
import { Segmented } from "@/components/ui/Segmented";
import { INTERVAL_OPTIONS, TIME_RANGES } from "@/constants";
import { formatClock } from "@/lib/format";
import { tick } from "@/services/monitoringEngine";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useMonitoringStore } from "@/stores/monitoringStore";
import type { TimeRangeKey } from "@/types";

function LiveControl() {
  const running = useMonitoringStore((s) => s.running);
  const lastUpdate = useMonitoringStore((s) => s.lastUpdate);
  const toggle = useMonitoringStore((s) => s.toggle);

  const onToggle = () => {
    toggle();
    toast(running ? "Monitoring paused" : "Monitoring resumed", {
      description: running ? "Simulated metrics are frozen until you resume." : "Live simulated updates are flowing again.",
    });
  };

  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1">
      <StatusDot tone={running ? "ok" : "warn"} pulse={running} />
      <div className="leading-tight">
        <div className="text-xs font-semibold text-ink">{running ? "Live" : "Paused"}</div>
        <div className="tabular text-[10px] text-muted" aria-live="off">
          Updated {lastUpdate ? formatClock(lastUpdate) : "—"}
        </div>
      </div>
      <Button size="sm" variant={running ? "secondary" : "primary"} onClick={onToggle} aria-label={running ? "Pause monitoring" : "Resume monitoring"}>
        {running ? <Pause size={13} /> : <Play size={13} />}
        <span className="hidden sm:inline">{running ? "Pause" : "Resume"}</span>
      </Button>
    </div>
  );
}

export function Toolbar() {
  const timeRange = useDashboardStore((s) => s.timeRange);
  const setTimeRange = useDashboardStore((s) => s.setTimeRange);
  const view = useDashboardStore((s) => s.view);
  const intervalMs = useMonitoringStore((s) => s.intervalMs);
  const setIntervalMs = useMonitoringStore((s) => s.setIntervalMs);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Segmented<TimeRangeKey>
        label="Time range"
        value={timeRange}
        onChange={(v) => {
          setTimeRange(v);
        }}
        options={TIME_RANGES.map((r) => ({ value: r.key, label: r.short, title: r.label }))}
      />
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <LiveControl />
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <Timer size={14} />
          <SelectField
            label="Update interval"
            value={String(intervalMs)}
            onChange={(v) => {
              setIntervalMs(Number(v));
              toast.success(`Update interval set to ${INTERVAL_OPTIONS.find((o) => o.value === Number(v))?.label ?? v}`);
            }}
            className="h-8 text-xs"
          >
            {INTERVAL_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                Every {o.label}
              </option>
            ))}
          </SelectField>
        </label>
        <Button
          onClick={() => {
            tick();
            toast.success("Metrics refreshed", { description: "A new simulated sample was generated." });
          }}
        >
          <RefreshCw size={14} /> Refresh
        </Button>
        <ExportMenu />
        {view === "overview" ? <WidgetsMenu /> : null}
      </div>
    </div>
  );
}

