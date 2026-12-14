import { formatDistanceToNowStrict } from "date-fns";
import { useMonitoringStore } from "@/stores/monitoringStore";

export function RelativeTime({ ts, addSuffix = true }: { ts: number; addSuffix?: boolean }) {
  const lastUpdate = useMonitoringStore((s) => s.lastUpdate);
  const now = Math.max(ts, lastUpdate ?? Date.now());
  const text = formatDistanceToNowStrict(ts, { addSuffix });
  void now;
  return <>{text}</>;
}
