import { Activity, AlertTriangle, CheckCircle2, XOctagon } from "lucide-react";
import { PageHeader, StatTile } from "@/components/ui/Misc";
import { ServiceCard } from "@/features/services/ServiceCard";
import { ServiceDetailsPanel } from "@/features/services/ServiceDetailsPanel";
import { formatMs } from "@/lib/format";
import { useServicesStore } from "@/stores/servicesStore";

export function ServicesGrid() {
  const services = useServicesStore((s) => s.services);
  const select = useServicesStore((s) => s.select);
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {services.map((s) => (
        <ServiceCard key={s.def.id} svc={s} onOpen={() => select(s.def.id)} />
      ))}
    </div>
  );
}

export function ServicesView() {
  const services = useServicesStore((s) => s.services);
  const ok = services.filter((s) => s.status === "operational").length;
  const degraded = services.filter((s) => s.status === "degraded").length;
  const outage = services.filter((s) => s.status === "outage").length;
  const avgRt = services.reduce((t, s) => t + s.responseMs, 0) / Math.max(1, services.length);

  return (
    <div>
      <PageHeader
        title="Service Health"
        description="Simulated health of application services. Open a service for health checks, dependencies and history."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Operational" value={ok} tone="ok" icon={CheckCircle2} hint={`of ${services.length} services`} />
        <StatTile label="Degraded" value={degraded} tone={degraded ? "warn" : "neutral"} icon={AlertTriangle} />
        <StatTile label="Outage" value={outage} tone={outage ? "crit" : "neutral"} icon={XOctagon} />
        <StatTile label="Avg response" value={formatMs(avgRt)} icon={Activity} hint="across services" />
      </div>
      <ServicesGrid />
      <ServiceDetailsPanel />
    </div>
  );
}

