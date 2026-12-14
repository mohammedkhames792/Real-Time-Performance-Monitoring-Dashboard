import { memo } from "react";
import { ArrowDown, ArrowUp, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/Misc";
import { SERVICE_NAMES } from "@/constants/services";
import { formatDuration } from "@/lib/format";
import { serverTone, usageTone } from "@/lib/tone";
import type { Server } from "@/types";
import { cn } from "@/utils/cn";

function Meter({ label, value, warn, crit, offline }: { label: string; value: number; warn: number; crit: number; offline: boolean }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="text-muted">{label}</span>
        <span className="tabular font-medium text-ink">{offline ? "—" : `${value.toFixed(0)}%`}</span>
      </div>
      <ProgressBar value={offline ? 0 : value} tone={usageTone(value, warn, crit)} />
    </div>
  );
}

const NET_LABEL = { up: "Connected", degraded: "Degraded", down: "Unreachable" } as const;

export const ServerCard = memo(function ServerCard({ server, onOpen }: { server: Server; onOpen: () => void }) {
  const offline = server.status === "offline";
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full flex-col rounded-xl border bg-surface p-4 text-left transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-accent",
        offline ? "border-crit/30 opacity-90" : "border-line"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink">{server.name}</div>
          <div className="tabular truncate text-[11px] text-muted">
            {server.id} · {server.ip}
          </div>
        </div>
        <Badge tone={serverTone(server.status)} dot>
          {server.status}
        </Badge>
      </div>

      <div className="mt-1.5 flex items-center gap-1 text-xs text-muted">
        <MapPin size={12} /> {server.region} · {SERVICE_NAMES[server.serviceId]}
      </div>

      <div className="mt-4 space-y-2.5">
        <Meter label="CPU" value={server.cpu} warn={70} crit={90} offline={offline} />
        <Meter label="Memory" value={server.mem} warn={75} crit={90} offline={offline} />
        <Meter label="Disk" value={server.disk} warn={80} crit={92} offline={false} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-muted">
        <span className={cn(server.netStatus === "up" ? "text-ok" : server.netStatus === "degraded" ? "text-warn" : "text-crit")}>
          ● {NET_LABEL[server.netStatus]}
        </span>
        {offline ? null : (
          <span className="tabular flex items-center gap-2">
            <span className="flex items-center"><ArrowDown size={11} />{server.netIn.toFixed(0)}</span>
            <span className="flex items-center"><ArrowUp size={11} />{server.netOut.toFixed(0)}</span>
          </span>
        )}
        <span className="tabular">Up {offline ? "—" : formatDuration((Date.now() - server.bootedAt) / 1000)}</span>
      </div>
    </button>
  );
});

