import {
  DETAIL_WINDOW_MS,
  MEM_TOTAL_GB,
  MINUTE,
  NET_CAPACITY_MBPS,
  RETENTION_MS,
  SECOND,
} from "@/constants";
import { clamp, gauss, rand, weightedPick } from "@/lib/random";
import type { MetricPoint } from "@/types";

export type IncidentKind = "surge" | "errors" | "memory";

interface Incident {
  kind: IncidentKind;
  power: number;
  total: number;
  left: number;
}

export interface SimState {
  noise: number;
  memNoise: number;
  incident: Incident | null;
  untilIncident: number;
}

export const createSimState = (untilIncident: number): SimState => ({
  noise: 0,
  memNoise: 0,
  incident: null,
  untilIncident,
});

export function startIncident(state: SimState, kind?: IncidentKind): IncidentKind {
  const chosen =
    kind ??
    weightedPick<IncidentKind>([
      { item: "surge", weight: 45 },
      { item: "errors", weight: 30 },
      { item: "memory", weight: 25 },
    ]);
  const total = chosen === "memory" ? rand(180, 300) : rand(100, 220);
  state.incident = {
    kind: chosen,
    power: chosen === "memory" ? rand(0.92, 1.1) : rand(0.85, 1.15),
    total,
    left: total,
  };
  return chosen;
}

const dayPhase = (t: number): number => {
  const d = new Date(t);
  const h = d.getHours() + d.getMinutes() / 60;
  // peaks mid-afternoon, trough in the early morning
  return Math.sin((2 * Math.PI * (h - 8)) / 24);
};

/**
 * Produces the next cluster-wide sample. Metrics are derived from one shared load
 * factor so CPU, latency, traffic and errors stay logically consistent.
 */
export function nextPoint(
  t: number,
  dt: number,
  state: SimState,
  incidentGap: [number, number]
): MetricPoint {
  const a = Math.exp(-dt / 25);
  state.noise = state.noise * a + gauss() * 0.05 * Math.sqrt(1 - a * a);
  const b = Math.exp(-dt / 300);
  state.memNoise = state.memNoise * b + gauss() * 2.2 * Math.sqrt(1 - b * b);

  let env = 0;
  let kind: IncidentKind | null = null;
  let power = 0;
  if (state.incident) {
    const inc = state.incident;
    inc.left -= dt;
    if (inc.left <= 0) {
      state.incident = null;
    } else {
      const progress = 1 - inc.left / inc.total;
      env = Math.pow(Math.sin(Math.PI * progress), 0.6);
      kind = inc.kind;
      power = inc.power;
    }
  } else {
    state.untilIncident -= dt;
    if (state.untilIncident <= 0) {
      startIncident(state);
      state.untilIncident = rand(incidentGap[0], incidentGap[1]);
    }
  }

  const surge = kind === "surge" ? power * env : 0;
  const errs = kind === "errors" ? power * env : 0;
  const memInc = kind === "memory" ? power * env : 0;

  const load = clamp(0.68 + 0.26 * dayPhase(t) + state.noise, 0.25, 1.15);
  const rps = Math.max(5, 1100 * load * (1 + 0.04 * gauss()) * (1 + 0.28 * surge));
  const cpu = clamp(16 + 52 * load + 30 * surge + 6 * errs + 8 * memInc + gauss() * 1.8, 3, 99.5);
  const errorRate = clamp(
    0.32 +
      0.9 * Math.max(0, (cpu - 70) / 30) +
      Math.abs(gauss()) * 0.12 +
      6.2 * errs +
      4.2 * surge +
      1.4 * memInc,
    0.03,
    38
  );
  const avgRt =
    (92 + 140 * load * load + 260 * Math.pow(Math.max(0, cpu - 60) / 40, 2) + 140 * errs + 90 * memInc) *
    (1 + 0.05 * gauss());
  const p95 = avgRt * clamp(2.05 + 0.12 * gauss(), 1.6, 2.6);
  const p99 = p95 * clamp(1.55 + 0.1 * gauss(), 1.25, 2);
  const minRt = avgRt * clamp(0.27 + 0.03 * gauss(), 0.15, 0.5);
  const maxRt = p99 * (1.25 + 0.25 * Math.abs(gauss()));

  const memPct = clamp(61 + 4 * dayPhase(t) + state.memNoise + 38 * memInc, 25, 99);
  const memUsedGb = (memPct / 100) * MEM_TOTAL_GB;

  const netIn = rps * 0.2 * (1 + 0.04 * gauss());
  const netOut = netIn * clamp(2.3 + 0.1 * gauss(), 1.8, 2.8);
  const bandwidthPct = clamp(((netIn + netOut) / NET_CAPACITY_MBPS) * 100, 1, 100);

  const failRps = (rps * errorRate) / 100;
  const availability = clamp(100 - 0.02 * Math.abs(gauss()) - Math.max(0, errorRate - 3) * 0.15, 90, 100);
  const health = clamp(
    100 -
      Math.max(0, cpu - 60) * 0.6 -
      Math.max(0, memPct - 75) * 0.8 -
      errorRate * 4 -
      Math.max(0, avgRt - 250) * 0.04,
    0,
    100
  );

  return {
    t,
    rps,
    okRps: rps - failRps,
    failRps,
    avgRt,
    minRt,
    maxRt,
    p95,
    p99,
    cpu,
    memUsedGb,
    memAvailGb: MEM_TOTAL_GB - memUsedGb,
    memPct,
    netIn,
    netOut,
    bandwidthPct,
    errorRate,
    activeUsers: Math.round(rps * 3.1 * (1 + 0.02 * gauss())),
    availability,
    health,
  };
}

export const LIVE_INCIDENT_GAP: [number, number] = [900, 1800];
export const SEED_INCIDENT_GAP: [number, number] = [1800, 6000];

/** Back-fills 48h of history: 1-minute resolution, with the last 30 minutes at 5s. */
export function seedHistory(now: number): { history: MetricPoint[]; state: SimState } {
  const state = createSimState(rand(1800, 5000));
  const history: MetricPoint[] = [];
  let t = now - RETENTION_MS;
  while (t <= now) {
    const fine = t > now - DETAIL_WINDOW_MS;
    const step = fine ? 5 * SECOND : MINUTE;
    history.push(nextPoint(t, step / 1000, state, SEED_INCIDENT_GAP));
    t += step;
  }
  state.incident = null;
  state.untilIncident = rand(60, 100);
  return { history, state };
}

/** Shared mutable simulation state used by the live engine. */
let live: SimState = createSimState(90);
export const getLiveState = (): SimState => live;
export const setLiveState = (s: SimState): void => {
  live = s;
};

