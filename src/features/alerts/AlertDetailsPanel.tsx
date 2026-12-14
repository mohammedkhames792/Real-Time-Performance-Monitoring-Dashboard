import { Check, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { SERVICE_NAMES } from "@/constants/services";
import { SeverityIcon, statusTone } from "@/features/alerts/AlertRow";
import { formatDateTime, formatDuration } from "@/lib/format";
import { severityTone } from "@/lib/tone";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useServicesStore } from "@/stores/servicesStore";

function TimelineItem({ label, time, done }: { label: string; time?: number; done: boolean }) {
  return (
    <li className="relative pl-6">
      <span
        className={`absolute left-0 top-1 h-3 w-3 rounded-full border-2 ${done ? "border-accent bg-accent" : "border-line bg-bg"}`}
      />
      <div className={`text-sm ${done ? "text-ink" : "text-muted"}`}>{label}</div>
      <div className="tabular text-xs text-muted">{time ? formatDateTime(time) : "Pending"}</div>
    </li>
  );
}

export function AlertDetailsPanel() {
  const selectedId = useAlertsStore((s) => s.selectedId);
  const alert = useAlertsStore((s) => s.alerts.find((a) => a.id === s.selectedId) ?? null);
  const select = useAlertsStore((s) => s.select);
  const acknowledge = useAlertsStore((s) => s.acknowledge);
  const resolve = useAlertsStore((s) => s.resolve);
  const setView = useDashboardStore((s) => s.setView);
  const selectService = useServicesStore((s) => s.select);

  return (
    <Drawer
      open={selectedId !== null && alert !== null}
      onClose={() => select(null)}
      title={alert?.title ?? ""}
      subtitle={alert ? `${alert.source} · ID ${alert.id}` : null}
    >
      {alert ? (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <SeverityIcon severity={alert.severity} size={18} />
            <div className="flex flex-wrap gap-2">
              <Badge tone={severityTone(alert.severity)}>{alert.severity}</Badge>
              <Badge tone={statusTone(alert.status)} dot>
                {alert.status}
              </Badge>
              {alert.autoResolved ? <Badge tone="info">auto-resolved</Badge> : null}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink">{alert.description}</p>

          {alert.value !== undefined && alert.threshold !== undefined ? (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-line bg-surface p-3">
                <div className="text-[11px] text-muted">{alert.metric ?? "Observed value"} (at trigger)</div>
                <div className="tabular mt-0.5 text-lg font-semibold text-ink">
                  {alert.unit === "ms" ? Math.round(alert.value) : alert.value.toFixed(1)}
                  {alert.unit}
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface p-3">
                <div className="text-[11px] text-muted">Threshold</div>
                <div className="tabular mt-0.5 text-lg font-semibold text-ink">
                  {alert.threshold}
                  {alert.unit}
                </div>
              </div>
            </div>
          ) : null}

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Affected services</h3>
            <div className="flex flex-wrap gap-2">
              {alert.services.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    select(null);
                    setView("services");
                    selectService(s);
                  }}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink hover:border-accent/50"
                >
                  {SERVICE_NAMES[s]}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Timeline</h3>
            <ul className="relative space-y-4 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-line">
              <TimelineItem label="Alert triggered" time={alert.createdAt} done />
              <TimelineItem label="Acknowledged" time={alert.acknowledgedAt} done={Boolean(alert.acknowledgedAt)} />
              <TimelineItem label={alert.autoResolved ? "Auto-resolved (condition cleared)" : "Resolved"} time={alert.resolvedAt} done={Boolean(alert.resolvedAt)} />
            </ul>
            {alert.resolvedAt ? (
              <p className="mt-3 text-xs text-muted">Total duration: {formatDuration((alert.resolvedAt - alert.createdAt) / 1000)}</p>
            ) : null}
          </section>

          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            {alert.status === "active" ? (
              <Button
                onClick={() => {
                  acknowledge(alert.id);
                  toast.success("Alert acknowledged");
                }}
              >
                <Check size={14} /> Acknowledge
              </Button>
            ) : null}
            {alert.status !== "resolved" ? (
              <Button
                variant="primary"
                onClick={() => {
                  resolve(alert.id);
                  toast.success("Alert resolved");
                }}
              >
                <CheckCheck size={14} /> Resolve
              </Button>
            ) : (
              <p className="text-sm text-muted">This alert is resolved.</p>
            )}
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

