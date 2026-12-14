import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, PageHeader } from "@/components/ui/Misc";
import { CpuChart, ErrorChart, LatencyChart, MemoryChart, NetworkChart, RequestsChart } from "@/features/analytics/charts";
import { KpiGrid } from "@/features/overview/KpiGrid";
import { RecentAlerts, ServersSummary, ServicesSummary } from "@/features/overview/SummaryWidgets";
import { useTimeRange } from "@/hooks/useRangeSeries";
import { useDashboardStore } from "@/stores/dashboardStore";

export function OverviewView() {
  const w = useDashboardStore((s) => s.widgets);
  const reset = useDashboardStore((s) => s.resetWidgets);
  const range = useTimeRange();
  const anyVisible = Object.values(w).some(Boolean);
  const showCharts = w.requests || w.latency || w.cpu || w.memory || w.network || w.errors;
  const showSummaries = w.servers || w.alerts || w.services;

  return (
    <div className="space-y-4">
      <PageHeader
        title="System Overview"
        description={`Live simulated health across the platform · ${range.label.toLowerCase()}`}
      />
      {!anyVisible ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState
            icon={LayoutGrid}
            title="All widgets are hidden"
            hint="Use the Widgets menu in the toolbar to choose what appears here."
            action={<Button variant="primary" onClick={reset}>Restore default widgets</Button>}
          />
        </div>
      ) : null}

      {w.kpis ? <KpiGrid /> : null}

      {showCharts ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {w.requests ? <RequestsChart /> : null}
          {w.latency ? <LatencyChart /> : null}
          {w.cpu ? <CpuChart /> : null}
          {w.memory ? <MemoryChart /> : null}
          {w.network ? <NetworkChart /> : null}
          {w.errors ? <ErrorChart /> : null}
        </div>
      ) : null}

      {showSummaries ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {w.servers ? <ServersSummary /> : null}
          {w.alerts ? <RecentAlerts /> : null}
          {w.services ? <ServicesSummary /> : null}
        </div>
      ) : null}
    </div>
  );
}

