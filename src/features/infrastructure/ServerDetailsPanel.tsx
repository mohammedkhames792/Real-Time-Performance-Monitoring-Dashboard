import { useMemo } from "react";
import { Power, PowerOff } from "lucide-react";
import { toast } from "sonner";
import { MiniChart } from "@/components/charts/MiniChart";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { ProgressBar } from "@/components/ui/Misc";
import { COLORS } from "@/constants";
import { SERVICE_NAMES } from "@/constants/services";
import { formatDuration, formatPct } from "@/lib/format";
import { serverTone, usageTone } from "@/lib/tone";
import { makeLog } from "@/services/logGenerator";
import { useLogsStore } from "@/stores/logsStore";
import { useMonitoringStore } from "@/stores/monitoringStore";
import { useServersStore } from "@/stores/serversStore";

const NET_LABEL = { up: "Connected", degraded: "Degraded", down: "Unreachable" } as const;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-2 text-sm last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="tabular truncate text-right text-ink">{value}</dd>
    </div>
  );
}

export function ServerDetailsPanel() {
  const selectedId = useServersStore((s) => s.selectedId);
  const servers = useServersStore((s) => s.servers);
  const select = useServersStore((s) => s.select);
  const forceOffline = useServersStore((s) => s.forceOffline);
  const running = useMonitoringStore((s) => s.running);
  const server = servers.find((s) => s.id === selectedId) ?? null;
  const samples = useMemo(() => (server ? server.history.map((h) => ({ ...h })) : []), [server]);
  const offline = server?.status === "offline";

  return (
    <Drawer
      open={server !== null}
      onClose={() => select(null)}
      title={server?.name ?? ""}
      subtitle={server ? `${server.id} · ${server.ip} · ${server.region}` : null}
    >
      {server ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone={serverTone(server.status)} dot>
              {server.status}
            </Badge>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  forceOffline(server.id, 12);
                  useLogsStore
                    .getState()
                    .push([makeLog(Date.now(), server.serviceId, "INFO", `Manual restart initiated for host ${server.name} (${server.ip})`)]);
                  toast.info(`Restarting ${server.name}`, {
                    description: running
                      ? "The simulated host will rejoin in about 12 seconds."
                      : "Resume monitoring to finish rebooting the simulated host.",
                  });
                }}
                disabled={offline}
              >
                <Power size={14} /> Restart
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  forceOffline(server.id, 75);
                  useLogsStore
                    .getState()
                    .push([makeLog(Date.now(), server.serviceId, "ERROR", `Simulated failure injected on host ${server.name} (${server.ip})`)]);
                  toast.error(`Simulated failure injected on ${server.name}`);
                }}
                disabled={offline}
              >
                <PowerOff size={14} /> Simulate failure
              </Button>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
            {[
              { label: "CPU", value: server.cpu, warn: 70, crit: 90 },
              { label: "Memory", value: server.mem, warn: 75, crit: 90 },
              { label: "Disk", value: server.disk, warn: 80, crit: 92 },
            ].map((m) => (
              <div key={m.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted">{m.label}</span>
                  <span className="tabular font-medium text-ink">{offline && m.label !== "Disk" ? "—" : formatPct(m.value)}</span>
                </div>
                <ProgressBar value={offline && m.label !== "Disk" ? 0 : m.value} tone={usageTone(m.value, m.warn, m.crit)} />
              </div>
            ))}
          </div>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">CPU & memory (live)</h3>
            <MiniChart
              label="CPU and memory history"
              data={samples}
              domain={[0, 100]}
              yFmt={(v) => `${Math.round(v)}%`}
              series={[
                { key: "cpu", label: "CPU", color: COLORS.cyan, fmt: formatPct },
                { key: "mem", label: "Memory", color: COLORS.violet, fmt: formatPct },
              ]}
            />
          </section>
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Network utilization</h3>
            <MiniChart
              label="Network utilization history"
              data={samples}
              domain={[0, 100]}
              height={130}
              yFmt={(v) => `${Math.round(v)}%`}
              series={[{ key: "net", label: "NIC", color: COLORS.success, fmt: formatPct }]}
            />
          </section>

          <dl className="rounded-xl border border-line bg-surface px-4 py-1">
            <Row label="Service" value={SERVICE_NAMES[server.serviceId]} />
            <Row label="Operating system" value={server.os} />
            <Row label="vCPU / memory" value={`${server.cores} cores · ${server.memTotalGb} GB`} />
            <Row label="Network status" value={NET_LABEL[server.netStatus]} />
            <Row label="Throughput" value={offline ? "—" : `↓ ${server.netIn.toFixed(0)} / ↑ ${server.netOut.toFixed(0)} Mbps`} />
            <Row
              label="Uptime"
              value={
                offline
                  ? `Offline · back in ~${Math.ceil(server.offlineLeft)}s${running ? "" : " (paused)"}`
                  : formatDuration((Date.now() - server.bootedAt) / 1000)
              }
            />
          </dl>
        </div>
      ) : null}
    </Drawer>
  );
}
