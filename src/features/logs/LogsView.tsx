import { useMemo } from "react";
import { Download, FileSearch, Pause, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatusDot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SearchInput, SelectField } from "@/components/ui/Inputs";
import { EmptyState, PageHeader } from "@/components/ui/Misc";
import { Segmented } from "@/components/ui/Segmented";
import { SERVICE_DEFS } from "@/constants/services";
import { LogRow } from "@/features/logs/LogRow";
import { exportLogs } from "@/lib/exporters";
import { useLogsStore } from "@/stores/logsStore";
import { useMonitoringStore } from "@/stores/monitoringStore";
import type { LogLevel, ServiceId } from "@/types";

const MAX_ROWS = 300;
const LEVELS: { value: LogLevel | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "INFO", label: "Info" },
  { value: "WARNING", label: "Warning" },
  { value: "ERROR", label: "Error" },
  { value: "DEBUG", label: "Debug" },
];

export function LogsView() {
  const logs = useLogsStore((s) => s.logs);
  const pending = useLogsStore((s) => s.pending.length);
  const streaming = useLogsStore((s) => s.streaming);
  const query = useLogsStore((s) => s.query);
  const level = useLogsStore((s) => s.level);
  const service = useLogsStore((s) => s.service);
  const setQuery = useLogsStore((s) => s.setQuery);
  const setLevel = useLogsStore((s) => s.setLevel);
  const setService = useLogsStore((s) => s.setService);
  const setStreaming = useLogsStore((s) => s.setStreaming);
  const clear = useLogsStore((s) => s.clear);
  const monitoring = useMonitoringStore((s) => s.running);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter(
      (l) =>
        (level === "ALL" || l.level === level) &&
        (service === "all" || l.service === service) &&
        (!q ||
          l.message.toLowerCase().includes(q) ||
          l.requestId.toLowerCase().includes(q) ||
          l.host.toLowerCase().includes(q) ||
          l.service.toLowerCase().includes(q))
    );
  }, [logs, query, level, service]);

  const shown = filtered.slice(0, MAX_ROWS);

  return (
    <div>
      <PageHeader
        title="Logs Explorer"
        description="Synthetic application logs streamed from the local simulation. Click a row to inspect its metadata."
        actions={
          <>
            <Button
              variant={streaming ? "secondary" : "primary"}
              onClick={() => {
                setStreaming(!streaming);
                toast(streaming ? "Log stream paused" : "Log stream resumed", {
                  description: streaming ? "New lines are buffered until you resume." : undefined,
                });
              }}
            >
              {streaming ? <Pause size={14} /> : <Play size={14} />}
              {streaming ? "Pause stream" : `Resume${pending ? ` (+${pending})` : ""}`}
            </Button>
            <Button onClick={exportLogs}>
              <Download size={14} /> Export
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clear();
                toast.success("Logs cleared");
              }}
            >
              <Trash2 size={14} /> Clear
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search message, service, request ID or host"
          aria-label="Search logs"
          wrapperClassName="w-full sm:w-80"
        />
        <Segmented<LogLevel | "ALL"> label="Log level" options={LEVELS} value={level} onChange={setLevel} />
        <SelectField label="Filter by service" value={service} onChange={(v) => setService(v as ServiceId | "all")}>
          <option value="all">All services</option>
          {SERVICE_DEFS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-xs text-muted">
          <span className="flex items-center gap-2">
            <StatusDot tone={streaming && monitoring ? "ok" : "warn"} pulse={streaming && monitoring} />
            {!streaming ? "Stream paused" : monitoring ? "Streaming live" : "Monitoring paused"}
          </span>
          <span className="tabular">
            {filtered.length.toLocaleString()} matching · showing {shown.length}
            {pending ? ` · ${pending} buffered` : ""}
          </span>
        </div>
        {shown.length === 0 ? (
          <EmptyState
            icon={FileSearch}
            title={logs.length === 0 ? "No logs yet" : "No logs match your filters"}
            hint={logs.length === 0 ? "New lines will appear as the simulation produces them." : "Adjust the search, level or service filter."}
            action={
              logs.length > 0 ? (
                <Button
                  onClick={() => {
                    setQuery("");
                    setLevel("ALL");
                    setService("all");
                  }}
                >
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="max-h-[68vh] overflow-y-auto" aria-label="Log lines">
            {shown.map((l) => (
              <LogRow key={l.id} log={l} query={query} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

