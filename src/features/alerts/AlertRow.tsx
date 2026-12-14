import { memo } from "react";
import { AlertOctagon, AlertTriangle, Check, CheckCheck, Info } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { SERVICE_NAMES } from "@/constants/services";
import { formatClock } from "@/lib/format";
import { TONE, severityTone } from "@/lib/tone";
import { useAlertsStore } from "@/stores/alertsStore";
import type { Alert, AlertSeverity } from "@/types";
import { cn } from "@/utils/cn";

export const SEVERITY_ICON = { critical: AlertOctagon, warning: AlertTriangle, info: Info } as const;

export function SeverityIcon({ severity, size = 16 }: { severity: AlertSeverity; size?: number }) {
  const Icon = SEVERITY_ICON[severity];
  const tone = TONE[severityTone(severity)];
  return (
    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border", tone.bg, tone.border, tone.text)}>
      <Icon size={size} />
    </span>
  );
}

export const statusTone = (s: Alert["status"]) => (s === "active" ? "crit" : s === "acknowledged" ? "warn" : "ok");

export const AlertRow = memo(function AlertRow({ alert }: { alert: Alert }) {
  const acknowledge = useAlertsStore((s) => s.acknowledge);
  const resolve = useAlertsStore((s) => s.resolve);
  const select = useAlertsStore((s) => s.select);

  return (
    <li
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-surface p-4 transition-colors hover:border-accent/50 sm:flex-row sm:items-center",
        alert.status === "active" && alert.severity === "critical" ? "border-crit/40" : "border-line",
        alert.status === "resolved" && "opacity-70"
      )}
    >
      <button type="button" onClick={() => select(alert.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
        <SeverityIcon severity={alert.severity} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">{alert.title}</span>
            <Badge tone={severityTone(alert.severity)}>{alert.severity}</Badge>
            <Badge tone={statusTone(alert.status)} dot>
              {alert.status}
            </Badge>
          </span>
          <span className="mt-1 line-clamp-2 block text-xs text-muted">{alert.description}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
            <span className="tabular" title={new Date(alert.createdAt).toLocaleString()}>
              {formatClock(alert.createdAt)} · <RelativeTime ts={alert.createdAt} />
            </span>
            <span>{alert.services.map((s) => SERVICE_NAMES[s]).join(", ")}</span>
          </span>
        </span>
      </button>
      <div className="flex shrink-0 gap-2 sm:flex-col lg:flex-row">
        {alert.status === "active" ? (
          <Button
            onClick={() => {
              acknowledge(alert.id);
              toast.success("Alert acknowledged", { description: alert.title });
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
              toast.success("Alert resolved", { description: alert.title });
            }}
          >
            <CheckCheck size={14} /> Resolve
          </Button>
        ) : null}
      </div>
    </li>
  );
});

