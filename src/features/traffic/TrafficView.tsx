import { useMemo } from "react";
import { Activity, Globe2, TrendingUp, Users } from "lucide-react";
import { PageHeader, StatTile } from "@/components/ui/Misc";
import { UsersChart } from "@/features/analytics/charts";
import { BarCard, DonutCard } from "@/features/traffic/DistributionCharts";
import { EndpointsTable, TopServices } from "@/features/traffic/EndpointsAndServices";
import { useRangeSeries } from "@/hooks/useRangeSeries";
import { formatCompact, formatInt } from "@/lib/format";
import { peak, totalRequests } from "@/lib/series";
import { TRAFFIC_BASE, distribute } from "@/lib/traffic";
import { useMetricsStore } from "@/stores/metricsStore";

export function TrafficView() {
  const history = useMetricsStore((s) => s.history);
  const last = history[history.length - 1];
  const { data, range } = useRangeSeries();

  const totalInRange = useMemo(
    () => (last ? totalRequests(history, last.t - range.ms, last.t) : 0),
    [history, last, range]
  );
  const peakUsers = useMemo(() => peak(data, "activeUsers"), [data]);

  const users = last?.activeUsers ?? 0;
  const t = last?.t ?? 0;
  const dist = useMemo(
    () => ({
      sources: distribute(TRAFFIC_BASE.sources, users, t, 0.3),
      devices: distribute(TRAFFIC_BASE.devices, users, t, 1.1),
      browsers: distribute(TRAFFIC_BASE.browsers, users, t, 2.4),
      countries: distribute(TRAFFIC_BASE.countries, users, t, 3.7),
    }),
    [users, t]
  );

  return (
    <div>
      <PageHeader
        title="Traffic & Users"
        description="Simulated audience and request analytics. Distribution charts scale with the live active-user count."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Active users" value={formatInt(users)} icon={Users} tone="info" hint="right now" />
        <StatTile label="Requests / minute" value={formatInt((last?.rps ?? 0) * 60)} icon={Activity} hint="current rate" />
        <StatTile label="Requests in range" value={formatCompact(totalInRange)} icon={TrendingUp} hint={range.label} />
        <StatTile label="Peak users" value={formatInt(peakUsers)} icon={Globe2} hint={range.label} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <UsersChart />
        <DonutCard title="Traffic Sources" subtitle="Share of active users by acquisition channel" data={dist.sources} unit="users" />
        <BarCard title="Geographic Distribution" subtitle="Active users by country" data={dist.countries} unit="users" />
        <div className="grid grid-cols-1 gap-4">
          <DonutCard title="Device Categories" subtitle="Active users by device type" data={dist.devices} unit="users" />
        </div>
        <BarCard title="Browser Distribution" subtitle="Active users by browser" data={dist.browsers} unit="users" />
        <TopServices />
        <div className="xl:col-span-2">
          <EndpointsTable totalInRange={totalInRange} />
        </div>
      </div>
    </div>
  );
}

