import { useMemo } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { MiniChart } from "@/components/charts/MiniChart";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { SERVICE_NAMES } from "@/constants/services";
import { COLORS } from "@/constants";
import { formatInt, formatMs, formatPct } from "@/lib/format";
import { TONE, serviceTone } from "@/lib/tone";
import { useServicesStore } from "@/stores/servicesStore";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="tabular mt-0.5 text-sm font-medium text-ink">{value}</div>
    </div>
  );
}

export function ServiceDetailsPanel() {
  const selectedId = useServicesStore((s) => s.selectedId);
  const services = useServicesStore((s) => s.services);
  const select = useServicesStore((s) => s.select);
  const runCheck = useServicesStore((s) => s.runCheck);
  const svc = services.find((s) => s.def.id === selectedId) ?? null;

  const rtData = useMemo(() => (svc ? svc.samples.map((p) => ({ t: p.t, rt: p.rt })) : []), [svc]);
  const errData = useMemo(() => (svc ? svc.samples.map((p) => ({ t: p.t, err: p.err })) : []), [svc]);

  return (
    <Drawer
      open={svc !== null}
      onClose={() => select(null)}
      title={svc?.def.name ?? ""}
      subtitle={svc ? <span>{svc.def.description}</span> : null}
    >
      {svc ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone={serviceTone(svc.status)} dot>
              {svc.status}
            </Badge>
            <Button
              variant="primary"
              onClick={() => {
                runCheck(svc.def.id);
                toast.success(`Health check completed for ${svc.def.name}`);
              }}
            >
              <RefreshCw size={14} /> Run health check
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Field label="Response time" value={formatMs(svc.responseMs)} />
            <Field label="Error rate" value={formatPct(svc.errorRate, 2)} />
            <Field label="Uptime" value={formatPct(svc.uptimePct, 3)} />
            <Field label="Throughput" value={`${formatInt(svc.rpm)} req/min`} />
            <Field label="Instances" value={String(svc.def.instances)} />
            <Field label="Version" value={svc.def.version} />
          </div>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Response time (ms)</h3>
            <MiniChart
              label="Response time history"
              data={rtData}
              series={[{ key: "rt", label: "Response", color: COLORS.accent, fmt: formatMs }]}
              yFmt={(v) => String(Math.round(v))}
            />
          </section>
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Error rate (%)</h3>
            <MiniChart
              label="Error rate history"
              data={errData}
              series={[{ key: "err", label: "Errors", color: COLORS.critical, fmt: (v) => formatPct(v, 2) }]}
              height={140}
            />
          </section>

          <section>
            <h3 className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted">
              <span>Health checks</span>
              <span className="font-normal normal-case">Last run <RelativeTime ts={svc.lastCheckAt} /></span>
            </h3>
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {svc.checks.map((c) => (
                <li key={c.name} className="flex items-center justify-between px-3 py-2.5 text-sm">
                  <span className="flex items-center gap-2 text-ink">
                    {c.ok ? <CheckCircle2 size={16} className="text-ok" /> : <XCircle size={16} className="text-crit" />}
                    {c.name}
                  </span>
                  <span className="tabular text-xs text-muted">{c.ok ? `${c.ms}ms` : "failed"}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Dependencies</h3>
            {svc.def.dependencies.length === 0 ? (
              <p className="text-sm text-muted">No upstream dependencies.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {svc.def.dependencies.map((d) => {
                  const dep = services.find((s) => s.def.id === d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => select(d)}
                      className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs text-ink hover:border-accent/50"
                    >
                      <span className={`h-2 w-2 rounded-full ${dep ? TONE[serviceTone(dep.status)].dot : "bg-ok"}`} />
                      {SERVICE_NAMES[d]}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </Drawer>
  );
}

