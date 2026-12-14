import { AlertsView } from "@/features/alerts/AlertsView";
import { InfrastructureView } from "@/features/infrastructure/InfrastructureView";
import { LogsView } from "@/features/logs/LogsView";
import { OverviewView } from "@/features/overview/OverviewView";
import { PerformanceView } from "@/features/analytics/PerformanceView";
import { ServicesView } from "@/features/services/ServicesView";
import { TrafficView } from "@/features/traffic/TrafficView";
import type { ViewId } from "@/types";

export function ViewRouter({ view }: { view: ViewId }) {
  switch (view) {
    case "overview":
      return <OverviewView />;
    case "performance":
      return <PerformanceView />;
    case "infrastructure":
      return <InfrastructureView />;
    case "services":
      return <ServicesView />;
    case "traffic":
      return <TrafficView />;
    case "alerts":
      return <AlertsView />;
    case "logs":
      return <LogsView />;
    default:
      return <OverviewView />;
  }
}
