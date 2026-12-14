import { useMemo } from "react";
import { BellOff } from "lucide-react";
import { Badge, StatusDot } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, ProgressBar } from "@/components/ui/Misc";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { SERVICE_NAMES } from "@/constants/services";
import { SeverityIcon } from "@/features/alerts/AlertRow";
import { formatMs, formatPct } from "@/lib/format";
import { TONE, serverTone, serviceTone, usageTone } from "@/lib/tone";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useServersStore } from "@/stores/serversStore";
import { useServicesStore } from "@/stores/servicesStore";
import type { ServerStatus } from "@/types";

const STATUSES: ServerStatus[] = ["healthy", "warning", "critical", "offline"];

export function ServersSummary() {
  const servers = useServersStore((s) => s.servers);
  const select = useServersStore((s) => s.select);
  const setView = useDashboardStore((s) => s.setView);
  const setFilter = useServersStore((s) => s.setStatusFilter);

  const counts = useMemo(() => {
    const c: Record<ServerStatus, number> = { healthy: 0, warning: 0, critical: 0, offline: 0 };
    servers.forEach((s) => (c[s.status] += 1));
    return c;
  }, [servers]);
  const top = useMemo(() => [...servers].sort((a, b) => b.cpu - a.cpu).slice(0, 5), [servers]);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Server fleet"
        subtitle={`${servers.length} simulated servers`}
        actions={
          <Button
            variant="ghost"
            onClick={() => {
              setFilter("all");
              setView("infrastructure");
            }}
          >
            View all
          </Button>
        }
      />
      <div className="grid grid-cols-4 gap-2 px-4 pt-3">
        {STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setFilter(st);
              setView("infrastructure");
            }}
            className="rounded-lg border border-line bg-surface2 p-2 text-center hover:border-accent/50"
          >
            <div className={`tabular text-lg font-semibold ${TONE[serverTone(st)].text}`}>{counts[st]}</div>
            <div className="text-[10px] capitalize text-muted">{st}</div>
          </button>
        ))}
      </div>
      <ul className="space-y-2.5 p-4">
        {top.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              className="block w-full text-left"
              onClick={() => {
                select(s.id);
                setView("infrastructure");
              }}
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-ink">
                  <StatusDot tone={serverTone(s.status)} />
                  {s.name}
                </span>
                <span className="tabular text-muted">{s.status === "offline" ? "offline" : `CPU ${s.cpu.toFixed(0)}%`}</span>
              </div>
              <ProgressBar value={s.status === "offline" ? 0 : s.cpu} tone={usageTone(s.cpu, 70, 90)} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RecentAlerts() {
  const alerts = useAlertsStore((s) => s.alerts);
  const select = useAlertsStore((s) => s.select);
  const setStatus = useAlertsStore((s) => s.setStatus);
  const setSeverity = useAlertsStore((s) => s.setSeverity);
  const setView = useDashboardStore((s) => s.setView);
  const recent = useMemo(() => alerts.filter((a) => a.status !== "resolved").slice(0, 5), [alerts]);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Recent alerts"
        subtitle="Open alerts and events"
        actions={
          <Button variant="ghost" onClick={() => setView("alerts")}>
            View all
          </Button>
        }
      />
      {recent.length === 0 ? (
        <EmptyState icon={BellOff} title="No open alerts" hint="All simulated systems are within thresholds." />
      ) : (
        <ul className="space-y-1 p-2 pt-3">
          {recent.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => {
                  setStatus("all");
                  setSeverity("all");
                  select(a.id);
                  setView("alerts");
                }}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface2"
              >
                <SeverityIcon severity={a.severity} size={15} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{a.title}</span>
                  <span className="block truncate text-xs text-muted">
                    <RelativeTime ts={a.createdAt} /> · {a.status}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ServicesSummary() {
  const services = useServicesStore((s) => s.services);
  const select = useServicesStore((s) => s.select);
  const setView = useDashboardStore((s) => s.setView);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Service health"
        subtitle="Simulated service checks"
        actions={
          <Button variant="ghost" onClick={() => setView("services")}>
            View all
          </Button>
        }
      />
      <ul className="space-y-0.5 p-2 pt-3">
        {services.map((s) => (
          <li key={s.def.id}>
            <button
              type="button"
              onClick={() => {
                select(s.def.id);
                setView("services");
              }}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-surface2"
            >
              <StatusDot tone={serviceTone(s.status)} pulse={s.status === "outage"} />
              <span className="min-w-0 flex-1 truncate text-sm text-ink">{SERVICE_NAMES[s.def.id]}</span>
              <span className="tabular text-xs text-muted">{formatMs(s.responseMs)}</span>
              <span className="tabular hidden w-12 text-right text-xs text-muted 2xl:inline">{formatPct(s.errorRate, 2)}</span>
              <Badge tone={serviceTone(s.status)}>{s.status}</Badge>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

