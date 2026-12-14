import { useEffect } from "react";
import { tick } from "@/services/monitoringEngine";
import { useMonitoringStore } from "@/stores/monitoringStore";

/** Drives the simulated monitoring loop. The interval is always cleared on cleanup. */
export function useMonitoringEngine(): void {
  const running = useMonitoringStore((s) => s.running);
  const intervalMs = useMonitoringStore((s) => s.intervalMs);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [running, intervalMs]);
}

