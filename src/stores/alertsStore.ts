import { create } from "zustand";
import { HOUR, MINUTE } from "@/constants";
import { uid } from "@/lib/random";
import type { Alert, AlertCondition, AlertSeverity, AlertStatus } from "@/types";

const MAX_ALERTS = 300;
const COOLDOWN_MS = 90 * 1000;
const AUTO_RESOLVE_TICKS = 8;

function seedAlerts(now: number): Alert[] {
  const base = (a: Omit<Alert, "id" | "kind">): Alert => ({
    ...a,
    id: uid("alr"),
    kind: a.key.startsWith("event:") ? "event" : "rule",
  });
  return [
    base({
      key: "server-offline:srv-apne1-011",
      severity: "critical",
      status: "active",
      title: "Server offline: worker-apne1-01",
      description: "worker-apne1-01 (198.51.100.90, ap-northeast-1) stopped responding to health probes.",
      services: ["background-workers"],
      source: "Rule: server offline",
      metric: "Server status",
      createdAt: now - 2 * MINUTE,
    }),
    base({
      key: "service-degraded:notification-service",
      severity: "warning",
      status: "active",
      title: "Notification Service degraded",
      description: "SMTP relay response time is 2.7x the service baseline; messages are being retried.",
      services: ["notification-service"],
      source: "Rule: service degradation",
      metric: "Response time",
      value: 261,
      threshold: 228,
      unit: "ms",
      createdAt: now - 14 * MINUTE,
    }),
    base({
      key: "event:seed-1",
      severity: "info",
      status: "acknowledged",
      title: "Deployment completed",
      description: "Release v4.12.3 rolled out to all gateway instances with zero failed health checks.",
      services: ["api-gateway"],
      source: "Deploy pipeline",
      createdAt: now - 52 * MINUTE,
      acknowledgedAt: now - 49 * MINUTE,
    }),
    base({
      key: "error-rate-high:seed",
      severity: "warning",
      status: "resolved",
      title: "Elevated error rate",
      description: "6.3% of requests failed for 4 minutes following a payment provider timeout.",
      services: ["api-gateway", "payment-service"],
      source: "Rule: error rate > 5%",
      metric: "Error rate",
      value: 6.3,
      threshold: 5,
      unit: "%",
      createdAt: now - 3 * HOUR,
      acknowledgedAt: now - 3 * HOUR + 2 * MINUTE,
      resolvedAt: now - 3 * HOUR + 9 * MINUTE,
    }),
    base({
      key: "mem-critical:seed",
      severity: "critical",
      status: "resolved",
      title: "Critical memory pressure",
      description: "Memory utilization peaked at 93.4% on worker nodes before a rolling restart.",
      services: ["background-workers"],
      source: "Rule: memory > 90%",
      metric: "Memory usage",
      value: 93.4,
      threshold: 90,
      unit: "%",
      createdAt: now - 7 * HOUR,
      acknowledgedAt: now - 7 * HOUR + 3 * MINUTE,
      resolvedAt: now - 7 * HOUR + 21 * MINUTE,
    }),
  ];
}

interface AlertsState {
  alerts: Alert[];
  clearCounts: Record<string, number>;
  selectedId: string | null;
  query: string;
  severity: AlertSeverity | "all";
  status: AlertStatus | "open" | "all";
  select: (id: string | null) => void;
  setQuery: (q: string) => void;
  setSeverity: (s: AlertSeverity | "all") => void;
  setStatus: (s: AlertStatus | "open" | "all") => void;
  acknowledge: (id: string) => void;
  acknowledgeAll: () => void;
  resolve: (id: string) => void;
  clearResolved: () => number;
  addEvent: (e: Pick<Alert, "title" | "description" | "services">, now: number) => Alert;
  syncConditions: (
    conditions: AlertCondition[],
    now: number
  ) => { created: Alert[]; autoResolved: Alert[] };
}

export const useAlertsStore = create<AlertsState>()((set, get) => ({
  alerts: seedAlerts(Date.now()),
  clearCounts: {},
  selectedId: null,
  query: "",
  severity: "all",
  status: "open",
  select: (selectedId) => set({ selectedId }),
  setQuery: (query) => set({ query }),
  setSeverity: (severity) => set({ severity }),
  setStatus: (status) => set({ status }),

  acknowledge: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === id && a.status === "active" ? { ...a, status: "acknowledged", acknowledgedAt: Date.now() } : a
      ),
    })),

  acknowledgeAll: () =>
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.status === "active" ? { ...a, status: "acknowledged", acknowledgedAt: Date.now() } : a
      ),
    })),

  resolve: (id) =>
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === id && a.status !== "resolved"
          ? { ...a, status: "resolved", resolvedAt: Date.now(), acknowledgedAt: a.acknowledgedAt ?? Date.now() }
          : a
      ),
    })),

  clearResolved: () => {
    const before = get().alerts.length;
    const alerts = get().alerts.filter((a) => a.status !== "resolved");
    set({ alerts, selectedId: alerts.some((a) => a.id === get().selectedId) ? get().selectedId : null });
    return before - alerts.length;
  },

  addEvent: (e, now) => {
    const alert: Alert = {
      id: uid("alr"),
      key: `event:${uid("e")}`,
      kind: "event",
      severity: "info",
      status: "active",
      source: "Platform event",
      createdAt: now,
      ...e,
    };
    set((s) => ({ alerts: [alert, ...s.alerts].slice(0, MAX_ALERTS) }));
    return alert;
  },

  syncConditions: (conditions, now) => {
    const { alerts, clearCounts } = get();
    const activeKeys = new Set(conditions.map((c) => c.key));
    const created: Alert[] = [];
    const autoResolved: Alert[] = [];
    const counts: Record<string, number> = {};

    // Dedupe: never raise a second alert while one is open or just resolved.
    for (const c of conditions) {
      const open = alerts.some((a) => a.key === c.key && a.status !== "resolved");
      const cooling = alerts.some((a) => a.key === c.key && a.resolvedAt && now - a.resolvedAt < COOLDOWN_MS);
      if (open || cooling) continue;
      created.push({ ...c, id: uid("alr"), kind: "rule", status: "active", createdAt: now });
    }

    const updated = alerts.map((a) => {
      if (a.status === "resolved" || a.kind !== "rule") return a;
      if (activeKeys.has(a.key)) return a;
      const n = (clearCounts[a.key] ?? 0) + 1;
      counts[a.key] = n;
      if (n >= AUTO_RESOLVE_TICKS && !activeKeys.has(a.key) && !a.key.endsWith(":seed")) {
        const r: Alert = { ...a, status: "resolved", resolvedAt: now, autoResolved: true };
        autoResolved.push(r);
        return r;
      }
      return a;
    });

    if (created.length || autoResolved.length) {
      set({ alerts: [...created, ...updated].slice(0, MAX_ALERTS), clearCounts: counts });
    } else {
      const prevKeys = Object.keys(clearCounts);
      const nextKeys = Object.keys(counts);
      const changed =
        prevKeys.length !== nextKeys.length ||
        nextKeys.some((k) => clearCounts[k] !== counts[k]);
      if (changed) set({ clearCounts: counts });
    }
    return { created, autoResolved };
  },
}));

