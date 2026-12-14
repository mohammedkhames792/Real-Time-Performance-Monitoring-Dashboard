import { useMemo } from "react";
import { BellOff, Download, Flame, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { SearchInput } from "@/components/ui/Inputs";
import { EmptyState, PageHeader, StatTile } from "@/components/ui/Misc";
import { Segmented } from "@/components/ui/Segmented";
import { SERVICE_NAMES } from "@/constants/services";
import { AlertDetailsPanel } from "@/features/alerts/AlertDetailsPanel";
import { AlertRow } from "@/features/alerts/AlertRow";
import { exportAlerts } from "@/lib/exporters";
import { INCIDENT_LABEL, triggerIncident } from "@/services/monitoringEngine";
import { useAlertsStore } from "@/stores/alertsStore";
import { useMonitoringStore } from "@/stores/monitoringStore";
import type { AlertSeverity, AlertStatus } from "@/types";

const SEVERITY_OPTIONS: { value: AlertSeverity | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "critical", label: "Critical" },
  { value: "warning", label: "Warning" },
  { value: "info", label: "Info" },
];

const STATUS_OPTIONS: { value: AlertStatus | "open" | "all"; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "active", label: "Active" },
  { value: "acknowledged", label: "Acknowledged" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export function AlertsView() {
  const alerts = useAlertsStore((s) => s.alerts);
  const query = useAlertsStore((s) => s.query);
  const severity = useAlertsStore((s) => s.severity);
  const status = useAlertsStore((s) => s.status);
  const setQuery = useAlertsStore((s) => s.setQuery);
  const setSeverity = useAlertsStore((s) => s.setSeverity);
  const setStatus = useAlertsStore((s) => s.setStatus);
  const clearResolved = useAlertsStore((s) => s.clearResolved);
  const running = useMonitoringStore((s) => s.running);

  const stats = useMemo(
    () => ({
      critical: alerts.filter((a) => a.status === "active" && a.severity === "critical").length,
      warning: alerts.filter((a) => a.status === "active" && a.severity === "warning").length,
      ack: alerts.filter((a) => a.status === "acknowledged").length,
      resolved: alerts.filter((a) => a.status === "resolved").length,
    }),
    [alerts]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (severity !== "all" && a.severity !== severity) return false;
      if (status === "open" ? a.status === "resolved" : status !== "all" && a.status !== status) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.services.some((s) => SERVICE_NAMES[s].toLowerCase().includes(q))
      );
    });
  }, [alerts, query, severity, status]);

  return (
    <div>
      <PageHeader
        title="Alerts & Incidents"
        description="Threshold-based alerts are raised from simulated metrics. Duplicates are suppressed while a condition is unresolved."
        actions={
          <>
            <Button
              onClick={() => {
                const kind = triggerIncident();
                toast.warning(`Simulated ${INCIDENT_LABEL[kind]} started`, {
                  description: running ? "Watch metrics and alerts react over the next minute." : "Resume monitoring to see its effect.",
                });
              }}
            >
              <Zap size={14} /> Simulate incident
            </Button>
            <Button onClick={exportAlerts}>
              <Download size={14} /> Export
            </Button>
            <Button
              variant="danger"
              disabled={stats.resolved === 0}
              onClick={() => {
                const n = clearResolved();
                toast.success(`Cleared ${n} resolved alert${n === 1 ? "" : "s"}`);
              }}
            >
              <Trash2 size={14} /> Clear resolved
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Active critical" value={stats.critical} tone={stats.critical ? "crit" : "neutral"} icon={Flame} />
        <StatTile label="Active warnings" value={stats.warning} tone={stats.warning ? "warn" : "neutral"} />
        <StatTile label="Acknowledged" value={stats.ack} />
        <StatTile label="Resolved" value={stats.resolved} tone="ok" />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search alerts or services"
          aria-label="Search alerts"
          wrapperClassName="w-full sm:w-72"
        />
        <Segmented<AlertSeverity | "all"> label="Severity filter" options={SEVERITY_OPTIONS} value={severity} onChange={setSeverity} />
        <Segmented<AlertStatus | "open" | "all"> label="Status filter" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState
            icon={BellOff}
            title="No alerts match your filters"
            hint="Everything looks quiet, or the current filters hide all alerts."
            action={
              <Button
                onClick={() => {
                  setQuery("");
                  setSeverity("all");
                  setStatus("all");
                }}
              >
                Show all alerts
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((a) => (
            <AlertRow key={a.id} alert={a} />
          ))}
        </ul>
      )}
      <AlertDetailsPanel />
    </div>
  );
}

