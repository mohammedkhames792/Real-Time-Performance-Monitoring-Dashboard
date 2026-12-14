import { memo, useState } from "react";
import { Check, ChevronRight, Copy, Filter } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { formatClockMs } from "@/lib/format";
import { levelTone } from "@/lib/tone";
import { useLogsStore } from "@/stores/logsStore";
import type { LogEntry } from "@/types";
import { cn } from "@/utils/cn";

function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let idx = lower.indexOf(needle, cursor);
  while (idx !== -1) {
    if (idx > cursor) parts.push(text.slice(cursor, idx));
    parts.push(
      <mark key={idx} className="rounded bg-accent/30 px-0.5 text-ink">
        {text.slice(idx, idx + q.length)}
      </mark>
    );
    cursor = idx + q.length;
    idx = lower.indexOf(needle, cursor);
  }
  if (parts.length === 0) return text;
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

export const LogRow = memo(function LogRow({ log, query }: { log: LogEntry; query: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const setService = useLogsStore((s) => s.setService);
  const fresh = Date.now() - log.t < 3000;

  const copyRequestId = async () => {
    try {
      await navigator.clipboard.writeText(log.requestId);
      setCopied(true);
      toast.success("Request ID copied", { description: log.requestId });
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Unable to copy to clipboard");
    }
  };

  return (
    <li className={cn("border-b border-line last:border-0", fresh && "row-in")}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-left hover:bg-surface2/60 md:flex-nowrap"
      >
        <ChevronRight size={13} className={cn("hidden shrink-0 text-muted transition-transform md:block", open && "rotate-90")} />
        <span className="tabular w-24 shrink-0 font-mono text-xs text-muted">{formatClockMs(log.t)}</span>
        <Badge tone={levelTone(log.level)} className="w-[4.5rem] shrink-0 justify-center uppercase">
          {log.level}
        </Badge>
        <span className="w-40 shrink-0 truncate font-mono text-xs text-accent">{log.service}</span>
        <span className={cn("basis-full font-mono text-xs text-ink md:basis-auto md:flex-1", !open && "md:truncate")}>
          {highlight(log.message, query)}
        </span>
      </button>
      {open ? (
        <div className="bg-surface2/50 px-4 py-3 font-mono text-[11px]">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
            <div>
              <dt className="text-muted">timestamp</dt>
              <dd className="text-ink">{new Date(log.t).toISOString()}</dd>
            </div>
            <div>
              <dt className="text-muted">request_id</dt>
              <dd className="flex items-center gap-1.5 text-ink">
                <span>{highlight(log.requestId, query)}</span>
                <button
                  type="button"
                  onClick={copyRequestId}
                  aria-label="Copy request ID"
                  title="Copy request ID"
                  className="rounded p-0.5 text-muted hover:bg-surface hover:text-ink"
                >
                  {copied ? <Check size={12} className="text-ok" /> : <Copy size={12} />}
                </button>
              </dd>
            </div>
            <div>
              <dt className="text-muted">host</dt>
              <dd className="text-ink">{highlight(log.host, query)}</dd>
            </div>
            <div>
              <dt className="text-muted">duration</dt>
              <dd className="text-ink">{log.durationMs !== undefined ? `${log.durationMs}ms` : "n/a"}</dd>
            </div>
          </dl>
          <div className="mt-2.5 flex items-center gap-2 border-t border-line/70 pt-2 font-sans">
            <button
              type="button"
              onClick={() => setService(log.service)}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] text-muted hover:border-accent/50 hover:text-ink"
            >
              <Filter size={11} /> Filter by {log.service}
            </button>
          </div>
        </div>
      ) : null}
    </li>
  );
});
