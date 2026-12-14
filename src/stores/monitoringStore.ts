import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_INTERVAL_MS, INTERVAL_OPTIONS } from "@/constants";

interface MonitoringState {
  running: boolean;
  intervalMs: number;
  lastUpdate: number | null;
  ticks: number;
  setRunning: (running: boolean) => void;
  toggle: () => void;
  setIntervalMs: (ms: number) => void;
  markUpdated: (t: number) => void;
}

export const useMonitoringStore = create<MonitoringState>()(
  persist(
    (set) => ({
      running: true,
      intervalMs: DEFAULT_INTERVAL_MS,
      lastUpdate: Date.now(),
      ticks: 0,
      setRunning: (running) => set({ running }),
      toggle: () => set((s) => ({ running: !s.running })),
      setIntervalMs: (intervalMs) => set({ intervalMs }),
      markUpdated: (lastUpdate) => set((s) => ({ lastUpdate, ticks: s.ticks + 1 })),
    }),
    {
      name: "pulse-monitoring-prefs",
      partialize: (s) => ({ intervalMs: s.intervalMs }),
      merge: (persisted, current) => {
        const saved = (persisted as Partial<MonitoringState> | undefined)?.intervalMs;
        const valid = INTERVAL_OPTIONS.some((o) => o.value === saved);
        return { ...current, intervalMs: valid && saved ? saved : current.intervalMs };
      },
    }
  )
);

