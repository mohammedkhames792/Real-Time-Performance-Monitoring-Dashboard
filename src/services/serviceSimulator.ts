import { SERVICE_DEFS } from "@/constants/services";
import { chance, clamp, gauss, rand } from "@/lib/random";
import type { MetricPoint, ServiceCheck, ServiceDef, ServiceSample, ServiceState, ServiceStatus } from "@/types";

const SAMPLE_CAP = 90;

const buildChecks = (def: ServiceDef, status: ServiceStatus, rt: number): ServiceCheck[] =>
  def.checks.map((name) => {
    const okChance = status === "operational" ? 0.995 : status === "degraded" ? 0.6 : 0.1;
    return { name, ok: chance(okChance), ms: Math.max(1, Math.round(rt * rand(0.1, 0.6))) };
  });

export function createServices(now: number): ServiceState[] {
  return SERVICE_DEFS.map((def) => {
    const startDegraded = def.id === "notification-service";
    const rt = startDegraded ? def.baseRt * 2.75 : def.baseRt;
    const err = startDegraded ? def.baseErr + 3.5 : def.baseErr;
    const status: ServiceStatus = startDegraded ? "degraded" : "operational";
    const samples: ServiceSample[] = Array.from({ length: 50 }, (_, i) => {
      const degradedSample = startDegraded && i >= 32;
      const sRt = degradedSample ? def.baseRt * 2.75 : def.baseRt;
      const sErr = degradedSample ? def.baseErr + 3.5 : def.baseErr;
      return {
        t: now - (50 - i) * 5000,
        rt: sRt * (1 + 0.08 * gauss()),
        err: Math.max(0.02, sErr * (1 + 0.25 * gauss())),
      };
    });
    return {
      def,
      status,
      responseMs: rt,
      errorRate: err,
      uptimePct: def.uptimeBase - (startDegraded ? 0.03 : rand(0, 0.02)),
      lastCheckAt: now - rand(1, def.checkEvery) * 1000,
      rpm: 0,
      incidentKind: startDegraded ? "degraded" : null,
      incidentLeft: startDegraded ? 40 : 0,
      checks: buildChecks(def, status, rt),
      samples,
    };
  });
}

const deriveServiceStatus = (def: ServiceDef, rt: number, err: number): ServiceStatus => {
  if (err >= 15 || rt > def.baseRt * 6) return "outage";
  if (err >= 2.5 || rt > def.baseRt * 2.4) return "degraded";
  return "operational";
};

export interface ServiceEvent {
  service: ServiceState;
  from: ServiceStatus;
}

export function stepServices(
  services: ServiceState[],
  point: MetricPoint,
  dt: number,
  now: number
): { services: ServiceState[]; events: ServiceEvent[] } {
  const events: ServiceEvent[] = [];

  const next = services.map((s): ServiceState => {
    const { def } = s;
    let kind = s.incidentKind;
    let left = Math.max(0, s.incidentLeft - dt);
    if (kind && left === 0) kind = null;
    if (!kind && chance(dt / 6000)) {
      kind = chance(0.2) ? "outage" : "degraded";
      left = rand(30, 80);
    }

    const loadFactor = Math.max(0.6, point.avgRt / 170);
    let rt = def.baseRt * Math.pow(loadFactor, 0.8) * (1 + 0.07 * gauss());
    let err = def.baseErr * (1 + 0.3 * Math.abs(gauss())) + point.errorRate * def.sensitivity;
    if (kind === "degraded") {
      rt *= 2.8;
      err += 3.5;
    } else if (kind === "outage") {
      rt *= 7;
      err += 28;
    }
    rt = Math.max(1, rt);

    const status = deriveServiceStatus(def, rt, err);
    const uptimeDelta =
      status === "outage" ? -0.004 * dt : status === "degraded" ? -0.0008 * dt : 0.00003 * dt;
    const uptimePct = clamp(s.uptimePct + uptimeDelta, 97, def.uptimeBase);

    const dueCheck = now - s.lastCheckAt >= def.checkEvery * 1000 - 400;
    const sample: ServiceSample = { t: now, rt, err };
    const updated: ServiceState = {
      ...s,
      status,
      responseMs: rt,
      errorRate: err,
      uptimePct,
      rpm: point.rps * 60 * def.share * (status === "outage" ? 0.4 : 1),
      incidentKind: kind,
      incidentLeft: kind ? left : 0,
      lastCheckAt: dueCheck ? now : s.lastCheckAt,
      checks: dueCheck ? buildChecks(def, status, rt) : s.checks,
      samples: s.samples.length >= SAMPLE_CAP ? [...s.samples.slice(1), sample] : [...s.samples, sample],
    };
    if (status !== s.status) events.push({ service: updated, from: s.status });
    return updated;
  });

  return { services: next, events };
}

export function runHealthCheck(s: ServiceState, now: number): ServiceState {
  return {
    ...s,
    lastCheckAt: now,
    checks: buildChecks(s.def, s.status, s.responseMs),
  };
}

