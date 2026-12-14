import { toast } from "sonner";
import { chance, clamp, pick, rand } from "@/lib/random";
import { evaluateConditions, INFO_EVENTS } from "@/services/alertEngine";
import { makeLog, generateLogs } from "@/services/logGenerator";
import { LIVE_INCIDENT_GAP, getLiveState, nextPoint, startIncident } from "@/services/metricsEngine";
import type { IncidentKind } from "@/services/metricsEngine";
import { stepServers } from "@/services/serverSimulator";
import { stepServices } from "@/services/serviceSimulator";
import { useAlertsStore } from "@/stores/alertsStore";
import { useLogsStore } from "@/stores/logsStore";
import { useMetricsStore } from "@/stores/metricsStore";
import { useMonitoringStore } from "@/stores/monitoringStore";
import { useServersStore } from "@/stores/serversStore";
import { useServicesStore } from "@/stores/servicesStore";
import type { LogEntry } from "@/types";

/**
 * One monitoring cycle: generates a new simulated sample, steps servers and
 * services, emits logs and evaluates alert rules. All data is local and synthetic.
 */
export function tick(): void {
  const now = Date.now();
  const metrics = useMetricsStore.getState();
  const last = metrics.history[metrics.history.length - 1];
  const dt = clamp(last ? (now - last.t) / 1000 : 2, 0.5, 30);

  const point = nextPoint(now, dt, getLiveState(), LIVE_INCIDENT_GAP);
  metrics.push(point);

  const serversState = useServersStore.getState();
  const stepped = stepServers(serversState.servers, point, dt, now);
  serversState.setServers(stepped.servers);

  const servicesState = useServicesStore.getState();
  const steppedServices = stepServices(servicesState.services, point, dt, now);
  servicesState.setServices(steppedServices.services);

  const logs: LogEntry[] = generateLogs(
    now,
    clamp(Math.round((useMonitoringStore.getState().intervalMs / 1000) * rand(1, 2.5)), 1, 12),
    point.errorRate
  );

  for (const e of stepped.events) {
    if (e.kind === "offline") {
      logs.push(makeLog(now, e.server.serviceId, "ERROR", `Host ${e.server.name} (${e.server.ip}) stopped responding to health probes`));
    } else if (e.kind === "recovered") {
      logs.push(makeLog(now, e.server.serviceId, "INFO", `Host ${e.server.name} rebooted and rejoined the pool`));
    } else {
      const level =
        e.server.status === "critical" ? "ERROR" : e.server.status === "warning" ? "WARNING" : "INFO";
      logs.push(
        makeLog(now, e.server.serviceId, level, `Host ${e.server.name} status ${e.from} -> ${e.server.status}`)
      );
    }
  }
  for (const e of steppedServices.events) {
    const level = e.service.status === "operational" ? "INFO" : e.service.status === "degraded" ? "WARNING" : "ERROR";
    logs.push(makeLog(now, e.service.def.id, level, `Service health changed: ${e.from} -> ${e.service.status}`));
  }

  const alerts = useAlertsStore.getState();
  const { created, autoResolved } = alerts.syncConditions(
    evaluateConditions(point, stepped.servers, steppedServices.services),
    now
  );
  for (const a of created) {
    const service = a.services[0] ?? "api-gateway";
    logs.push(makeLog(now, service, a.severity === "critical" ? "ERROR" : "WARNING", `Alert raised: ${a.title}`));
    const opts = { id: a.id, description: a.description };
    if (a.severity === "critical") toast.error(a.title, opts);
    else toast.warning(a.title, opts);
  }
  for (const a of autoResolved) {
    const service = a.services[0] ?? "api-gateway";
    logs.push(makeLog(now, service, "INFO", `Alert auto-resolved: ${a.title}`));
  }
  if (chance(dt / 240)) {
    const info = pick(INFO_EVENTS);
    alerts.addEvent(info, now);
    logs.push(makeLog(now, info.services[0] ?? "api-gateway", "INFO", info.title));
    toast.info(info.title, { description: info.description });
  }

  useLogsStore.getState().push(logs);
  useMonitoringStore.getState().markUpdated(now);
}

export function triggerIncident(kind?: IncidentKind): IncidentKind {
  return startIncident(getLiveState(), kind);
}

export const INCIDENT_LABEL: Record<IncidentKind, string> = {
  surge: "traffic surge",
  errors: "error burst",
  memory: "memory leak",
};

