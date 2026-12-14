import { useMemo } from "react";
import { Download, ServerOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SearchInput, SelectField } from "@/components/ui/Inputs";
import { EmptyState, PageHeader } from "@/components/ui/Misc";
import { ServerCard } from "@/features/infrastructure/ServerCard";
import { ServerDetailsPanel } from "@/features/infrastructure/ServerDetailsPanel";
import { ServiceDetailsPanel } from "@/features/services/ServiceDetailsPanel";
import { ServicesGrid } from "@/features/services/ServicesView";
import { exportServers } from "@/lib/exporters";
import { TONE, serverTone } from "@/lib/tone";
import { useServersStore } from "@/stores/serversStore";
import type { ServerSort } from "@/stores/serversStore";
import type { ServerStatus } from "@/types";
import { cn } from "@/utils/cn";

const STATUSES: ServerStatus[] = ["healthy", "warning", "critical", "offline"];

export function InfrastructureView() {
  const servers = useServersStore((s) => s.servers);
  const query = useServersStore((s) => s.query);
  const statusFilter = useServersStore((s) => s.statusFilter);
  const sortBy = useServersStore((s) => s.sortBy);
  const setQuery = useServersStore((s) => s.setQuery);
  const setStatusFilter = useServersStore((s) => s.setStatusFilter);
  const setSortBy = useServersStore((s) => s.setSortBy);
  const select = useServersStore((s) => s.select);

  const counts = useMemo(() => {
    const c: Record<ServerStatus, number> = { healthy: 0, warning: 0, critical: 0, offline: 0 };
    servers.forEach((s) => (c[s.status] += 1));
    return c;
  }, [servers]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = servers.filter(
      (s) =>
        (statusFilter === "all" || s.status === statusFilter) &&
        (!q || [s.name, s.id, s.ip, s.region].some((v) => v.toLowerCase().includes(q)))
    );
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "uptime":
          return a.bootedAt - b.bootedAt;
        default:
          return b[sortBy] - a[sortBy];
      }
    });
  }, [servers, query, statusFilter, sortBy]);

  return (
    <div className="space-y-8">
      <section>
        <PageHeader
          title="Infrastructure"
          description="Simulated server fleet across regions. Statuses change as resource usage and random failures evolve."
          actions={
            <Button onClick={exportServers}>
              <Download size={14} /> Export servers
            </Button>
          }
        />

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              statusFilter === "all" ? "border-accent bg-accent/15 text-ink" : "border-line text-muted hover:text-ink"
            )}
          >
            All <span className="tabular ml-1 text-muted">{servers.length}</span>
          </button>
          {STATUSES.map((st) => {
            const tone = TONE[serverTone(st)];
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(statusFilter === st ? "all" : st)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                  statusFilter === st ? cn(tone.border, tone.bg, "text-ink") : "border-line text-muted hover:text-ink"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", tone.dot)} />
                {st} <span className="tabular text-muted">{counts[st]}</span>
              </button>
            );
          })}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search name, ID, IP or region"
            aria-label="Search servers"
            wrapperClassName="w-full sm:w-72"
          />
          <SelectField label="Sort servers" value={sortBy} onChange={(v) => setSortBy(v as ServerSort)}>
            <option value="cpu">Sort: CPU usage</option>
            <option value="mem">Sort: Memory usage</option>
            <option value="disk">Sort: Disk usage</option>
            <option value="uptime">Sort: Uptime</option>
            <option value="name">Sort: Name</option>
          </SelectField>
          <span className="ml-auto text-xs text-muted">
            Showing {visible.length} of {servers.length}
          </span>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface">
            <EmptyState
              icon={ServerOff}
              title="No servers match your filters"
              hint="Try a different search term or status."
              action={
                <Button
                  onClick={() => {
                    setQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Reset filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visible.map((s) => (
              <ServerCard key={s.id} server={s} onOpen={() => select(s.id)} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-ink">Application services</h2>
        <ServicesGrid />
      </section>

      <ServerDetailsPanel />
      <ServiceDetailsPanel />
    </div>
  );
}

