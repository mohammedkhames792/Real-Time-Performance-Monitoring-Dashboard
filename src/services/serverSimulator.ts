import { SERVER_SEEDS } from "@/constants/servers";
import { clamp, chance, gauss, rand } from "@/lib/random";
import type { MetricPoint, Server, ServerSample, ServerStatus } from "@/types";

const SAMPLE_CAP = 90;

export function deriveStatus(s: Pick<Server, "cpu" | "mem" | "disk" | "netStatus" | "offlineLeft">): ServerStatus {
  if (s.offlineLeft > 0) return "offline";
  if (s.cpu >= 92 || s.mem >= 94 || s.disk >= 95) return "critical";
  if (s.cpu >= 78 || s.mem >= 86 || s.disk >= 88 || s.netStatus === "degraded") return "warning";
  return "healthy";
}

const pushSample = (history: ServerSample[], sample: ServerSample): ServerSample[] =>
  history.length >= SAMPLE_CAP ? [...history.slice(1), sample] : [...history, sample];

export function createServers(now: number): Server[] {
  return SERVER_SEEDS.map((seed, i) => {
    const cpuBias = rand(0.78, 1.18);
    const memBase = rand(48, 70);
    const cpu = clamp(48 * cpuBias, 5, 95);
    const history: ServerSample[] = Array.from({ length: 40 }, (_, k) => ({
      t: now - (40 - k) * 5000,
      cpu: clamp(cpu + gauss() * 3, 2, 99),
      mem: clamp(memBase + gauss() * 1, 5, 99),
      net: clamp(rand(40, 90) + gauss() * 6, 1, 100),
    }));
    const server: Server = {
      ...seed,
      ip: `198.51.100.${20 + i * 7}`,
      cpu,
      mem: memBase,
      disk: seed.serviceId === "database-service" ? rand(62, 78) : rand(35, 66),
      netStatus: "up",
      netIn: 0,
      netOut: 0,
      status: "healthy",
      bootedAt: now - rand(3, 60) * 86_400_000,
      offlineLeft: 0,
      degradedLeft: 0,
      cpuBias,
      memBase,
      netShare: rand(0.7, 1.3),
      history,
    };
    let built = server;
    // Make the initial fleet state interesting for the demo
    if (i === 10) {
      built = takeOffline(built, 150);
      built = {
        ...built,
        history: built.history.map((h, idx) =>
          idx >= built.history.length - 12 ? { ...h, cpu: 0, mem: 0, net: 0 } : h
        ),
      };
    } else {
      if (i === 4) built.disk = 91.5;
      if (i === 8) built.mem = 87;
      built.status = deriveStatus(built);
    }
    return built;
  });
}

export function takeOffline(server: Server, seconds: number): Server {
  return {
    ...server,
    offlineLeft: seconds,
    cpu: 0,
    mem: 0,
    netIn: 0,
    netOut: 0,
    netStatus: "down",
    status: "offline",
  };
}

export interface ServerEvent {
  server: Server;
  kind: "offline" | "recovered" | "status";
  from?: ServerStatus;
}

export function stepServers(
  servers: Server[],
  point: MetricPoint,
  dt: number,
  now: number
): { servers: Server[]; events: ServerEvent[] } {
  const events: ServerEvent[] = [];
  const count = servers.length;

  const next = servers.map((s): Server => {
    if (s.offlineLeft > 0) {
      const left = s.offlineLeft - dt;
      if (left > 0) {
        return {
          ...s,
          offlineLeft: left,
          history: pushSample(s.history, { t: now, cpu: 0, mem: 0, net: 0 }),
        };
      }
      const booted: Server = {
        ...s,
        offlineLeft: 0,
        bootedAt: now,
        cpu: 9,
        mem: 30,
        netStatus: "up",
        degradedLeft: 0,
      };
      booted.status = deriveStatus(booted);
      events.push({ server: booted, kind: "recovered", from: "offline" });
      return booted;
    }

    if (chance(dt / 4800)) {
      const down = takeOffline(s, rand(40, 100));
      events.push({ server: down, kind: "offline", from: s.status });
      return { ...down, history: pushSample(s.history, { t: now, cpu: 0, mem: 0, net: 0 }) };
    }

    const cpuTarget = clamp(point.cpu * s.cpuBias, 3, 99);
    const memTarget = s.memBase + (point.memPct - 62) * 0.7;
    const cpu = clamp(s.cpu + (cpuTarget - s.cpu) * 0.4 + gauss() * 2, 2, 99.9);
    const mem = clamp(s.mem + (memTarget - s.mem) * 0.15 + gauss() * 0.35, 5, 99.5);
    let disk = s.disk + dt * 0.0004;
    if (disk > 97) disk = 71;

    let degradedLeft = Math.max(0, s.degradedLeft - dt);
    if (degradedLeft === 0 && chance(dt / 2400)) degradedLeft = rand(20, 60);

    const netIn = (point.netIn / count) * s.netShare * (1 + 0.1 * gauss());
    const netOut = (point.netOut / count) * s.netShare * (1 + 0.1 * gauss());
    const netPct = clamp(((netIn + netOut) / (NET_PER_SERVER_CAP)) * 100, 1, 100);

    const updated: Server = {
      ...s,
      cpu,
      mem,
      disk,
      netIn: Math.max(0, netIn),
      netOut: Math.max(0, netOut),
      degradedLeft,
      netStatus: degradedLeft > 0 ? "degraded" : "up",
      history: pushSample(s.history, { t: now, cpu, mem, net: netPct }),
    };
    updated.status = deriveStatus(updated);
    if (updated.status !== s.status) {
      events.push({ server: updated, kind: "status", from: s.status });
    }
    return updated;
  });

  return { servers: next, events };
}

const NET_PER_SERVER_CAP = 250;

