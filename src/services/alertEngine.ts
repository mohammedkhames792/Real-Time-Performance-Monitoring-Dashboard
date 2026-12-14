import { THRESHOLDS } from "@/constants";
import { SERVICE_NAMES } from "@/constants/services";
import { formatPct } from "@/lib/format";
import type { AlertCondition, MetricPoint, Server, ServiceState } from "@/types";

/** Threshold rules evaluated every monitoring tick. */
export function evaluateConditions(
  point: MetricPoint,
  servers: readonly Server[],
  services: readonly ServiceState[]
): AlertCondition[] {
  const out: AlertCondition[] = [];

  if (point.cpu > THRESHOLDS.cpuAlert) {
    out.push({
      key: "cpu-high",
      severity: "warning",
      title: "High CPU utilization",
      description: `Cluster CPU reached ${formatPct(point.cpu)}, above the ${THRESHOLDS.cpuAlert}% warning threshold.`,
      services: ["api-gateway", "background-workers"],
      source: "Rule: cpu > 85%",
      metric: "CPU usage",
      value: point.cpu,
      threshold: THRESHOLDS.cpuAlert,
      unit: "%",
    });
  }

  if (point.memPct > THRESHOLDS.memCritical) {
    out.push({
      key: "mem-critical",
      severity: "critical",
      title: "Critical memory pressure",
      description: `Memory utilization is ${formatPct(point.memPct)}, above the ${THRESHOLDS.memCritical}% critical threshold. OOM kills are likely.`,
      services: ["api-gateway", "payment-service", "background-workers"],
      source: "Rule: memory > 90%",
      metric: "Memory usage",
      value: point.memPct,
      threshold: THRESHOLDS.memCritical,
      unit: "%",
    });
  }

  if (point.errorRate > THRESHOLDS.errAlert) {
    out.push({
      key: "error-rate-high",
      severity: "warning",
      title: "Elevated error rate",
      description: `${formatPct(point.errorRate, 2)} of requests are failing, above the ${THRESHOLDS.errAlert}% threshold.`,
      services: ["api-gateway", "payment-service"],
      source: "Rule: error rate > 5%",
      metric: "Error rate",
      value: point.errorRate,
      threshold: THRESHOLDS.errAlert,
      unit: "%",
    });
  }

  if (point.p99 > THRESHOLDS.p99Alert) {
    out.push({
      key: "latency-p99",
      severity: "warning",
      title: "P99 latency degradation",
      description: `P99 latency is ${Math.round(point.p99)}ms, above the ${THRESHOLDS.p99Alert}ms objective.`,
      services: ["api-gateway"],
      source: "Rule: p99 > 1500ms",
      metric: "P99 latency",
      value: point.p99,
      threshold: THRESHOLDS.p99Alert,
      unit: "ms",
    });
  }

  for (const s of servers) {
    if (s.status === "offline") {
      out.push({
        key: `server-offline:${s.id}`,
        severity: "critical",
        title: `Server offline: ${s.name}`,
        description: `${s.name} (${s.ip}, ${s.region}) stopped responding to health probes.`,
        services: [s.serviceId],
        source: "Rule: server offline",
        metric: "Server status",
      });
    } else if (s.cpu >= 92 || s.mem >= 94 || s.disk >= 95) {
      out.push({
        key: `server-saturated:${s.id}`,
        severity: "warning",
        title: `Resource saturation: ${s.name}`,
        description: `${s.name} is near capacity (CPU ${s.cpu.toFixed(0)}%, memory ${s.mem.toFixed(0)}%, disk ${s.disk.toFixed(0)}%).`,
        services: [s.serviceId],
        source: "Rule: server saturation",
        metric: "Resource usage",
        value: Math.max(s.cpu, s.mem, s.disk),
        threshold: 92,
        unit: "%",
      });
    }
  }

  for (const svc of services) {
    if (svc.status === "outage") {
      out.push({
        key: `service-outage:${svc.def.id}`,
        severity: "critical",
        title: `${SERVICE_NAMES[svc.def.id]} outage`,
        description: `Health checks are failing: error rate ${formatPct(svc.errorRate)} with ${Math.round(svc.responseMs)}ms response time.`,
        services: [svc.def.id],
        source: "Rule: service outage",
        metric: "Error rate",
        value: svc.errorRate,
        threshold: 15,
        unit: "%",
      });
    } else if (svc.status === "degraded") {
      out.push({
        key: `service-degraded:${svc.def.id}`,
        severity: "warning",
        title: `${SERVICE_NAMES[svc.def.id]} degraded`,
        description: `Response time ${Math.round(svc.responseMs)}ms and error rate ${formatPct(svc.errorRate)} are above service baselines.`,
        services: [svc.def.id],
        source: "Rule: service degradation",
        metric: "Response time",
        value: svc.responseMs,
        threshold: Math.round(svc.def.baseRt * 2.4),
        unit: "ms",
      });
    }
  }

  return out;
}

export const INFO_EVENTS: { title: string; description: string; services: AlertCondition["services"] }[] = [
  {
    title: "Deployment completed",
    description: "Release rolled out to all instances with zero failed health checks.",
    services: ["api-gateway"],
  },
  {
    title: "Autoscaling event",
    description: "Worker pool scaled out by 2 instances after queue depth increased.",
    services: ["background-workers"],
  },
  {
    title: "Certificate renewed",
    description: "TLS certificate renewed automatically; next renewal in 60 days.",
    services: ["api-gateway", "auth-service"],
  },
  {
    title: "Database backup finished",
    description: "Nightly snapshot completed and verified against checksum.",
    services: ["database-service"],
  },
  {
    title: "Cache warmed",
    description: "Notification templates pre-loaded after configuration change.",
    services: ["notification-service"],
  },
];

