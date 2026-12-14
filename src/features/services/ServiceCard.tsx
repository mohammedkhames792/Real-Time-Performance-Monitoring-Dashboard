import { memo } from "react";
import { ChevronRight } from "lucide-react";
import { Sparkline } from "@/components/charts/Sparkline";
import { Badge } from "@/components/ui/Badge";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { formatMs, formatPct } from "@/lib/format";
import { TONE, serviceTone } from "@/lib/tone";
import type { ServiceState } from "@/types";
import { cn } from "@/utils/cn";

export const ServiceCard = memo(function ServiceCard({ svc, onOpen }: { svc: ServiceState; onOpen: () => void }) {
  const tone = serviceTone(svc.status);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full flex-col rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-accent"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink">{svc.def.name}</div>
          <div className="mt-0.5 line-clamp-1 text-xs text-muted">{svc.def.description}</div>
        </div>
        <Badge tone={tone} dot>
          {svc.status}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-muted">Response</dt>
          <dd className="tabular mt-0.5 text-sm font-medium text-ink">{formatMs(svc.responseMs)}</dd>
        </div>
        <div>
          <dt className="text-muted">Error rate</dt>
          <dd className={cn("tabular mt-0.5 text-sm font-medium", svc.errorRate >= 2.5 ? TONE.crit.text : "text-ink")}>
            {formatPct(svc.errorRate, 2)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Uptime</dt>
          <dd className="tabular mt-0.5 text-sm font-medium text-ink">{formatPct(svc.uptimePct, 3)}</dd>
        </div>
      </dl>

      <Sparkline data={svc.samples.slice(-40).map((s) => s.rt)} className={cn("mt-3", TONE[tone].text)} />

      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <span>Checked <RelativeTime ts={svc.lastCheckAt} /></span>
        <span className="flex items-center gap-0.5 text-accent opacity-0 transition-opacity group-hover:opacity-100">
          Details <ChevronRight size={12} />
        </span>
      </div>
    </button>
  );
});

