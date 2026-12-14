import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Bell, FileText, Gauge, HeartPulse, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SearchInput } from "@/components/ui/Inputs";
import { NAV_ITEMS } from "@/constants/navigation";
import { SERVICE_NAMES } from "@/constants/services";
import { useDismiss } from "@/hooks/useClickOutside";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useLogsStore } from "@/stores/logsStore";
import { useServersStore } from "@/stores/serversStore";
import { useServicesStore } from "@/stores/servicesStore";
import { cn } from "@/utils/cn";

interface Result {
  id: string;
  group: string;
  label: string;
  detail: string;
  icon: LucideIcon;
  run: () => void;
}

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const listboxId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(wrapRef, open, close);

  // "/" focuses the search box (listener removed on unmount)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const servers = useServersStore((s) => s.servers);
  const services = useServicesStore((s) => s.services);
  const alerts = useAlertsStore((s) => s.alerts);
  const logs = useLogsStore((s) => s.logs);

  const results = useMemo<Result[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const setView = useDashboardStore.getState().setView;
    const out: Result[] = [];

    NAV_ITEMS.filter((n) => n.label.toLowerCase().includes(q) || n.description.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((n) =>
        out.push({ id: `nav-${n.id}`, group: "Pages", label: n.label, detail: n.description, icon: Gauge, run: () => setView(n.id) })
      );

    servers
      .filter((s) =>
        [s.name, s.id, s.ip, s.region, s.serviceId, SERVICE_NAMES[s.serviceId], s.status].some((v) =>
          v.toLowerCase().includes(q)
        )
      )
      .slice(0, 3)
      .forEach((s) =>
        out.push({
          id: `srv-${s.id}`,
          group: "Servers",
          label: s.name,
          detail: `${s.ip} · ${s.region} · ${s.status}`,
          icon: Server,
          run: () => {
            setView("infrastructure");
            useServersStore.getState().select(s.id);
          },
        })
      );

    services
      .filter(
        (s) =>
          s.def.name.toLowerCase().includes(q) ||
          s.def.id.toLowerCase().includes(q) ||
          s.def.description.toLowerCase().includes(q) ||
          s.status.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((s) =>
        out.push({
          id: `svc-${s.def.id}`,
          group: "Services",
          label: s.def.name,
          detail: s.status,
          icon: HeartPulse,
          run: () => {
            setView("services");
            useServicesStore.getState().select(s.def.id);
          },
        })
      );

    alerts
      .filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.services.some((s) => SERVICE_NAMES[s].toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((a) =>
        out.push({
          id: `alr-${a.id}`,
          group: "Alerts",
          label: a.title,
          detail: `${a.severity} · ${a.status} · ${a.services.map((s) => SERVICE_NAMES[s]).join(", ")}`,
          icon: Bell,
          run: () => {
            setView("alerts");
            const st = useAlertsStore.getState();
            st.setStatus("all");
            st.setSeverity("all");
            st.setQuery("");
            st.select(a.id);
          },
        })
      );

    logs
      .filter(
        (l) =>
          l.message.toLowerCase().includes(q) ||
          l.requestId.toLowerCase().includes(q) ||
          l.host.toLowerCase().includes(q) ||
          l.service.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((l) =>
        out.push({
          id: `log-${l.id}`,
          group: "Logs",
          label: l.message,
          detail: `${l.level} · ${l.service} · ${l.requestId}`,
          icon: FileText,
          run: () => {
            setView("logs");
            const st = useLogsStore.getState();
            st.setLevel("ALL");
            st.setService("all");
            st.setQuery(query.trim());
          },
        })
      );
    return out;
  }, [query, servers, services, alerts, logs]);

  const activeIndex = results.length > 0 ? Math.min(cursor, results.length - 1) : -1;
  const showResults = open && query.trim().length > 0;

  const choose = (r: Result) => {
    r.run();
    setOpen(false);
    setQuery("");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      const r = results[activeIndex];
      if (r) choose(r);
    }
  };

  return (
    <div ref={wrapRef} className="relative min-w-0 flex-1 sm:max-w-md">
      <SearchInput
        ref={inputRef}
        role="combobox"
        aria-expanded={showResults}
        aria-controls={listboxId}
        aria-activedescendant={showResults && activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
        value={query}
        onChange={(v) => {
          setQuery(v);
          setOpen(true);
          setCursor(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search servers, alerts, logs…  ( / )"
        aria-label="Global search"
        trailing={
          <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-[10px] text-muted sm:block">
            /
          </kbd>
        }
      />
      {showResults ? (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border border-line bg-surface p-1.5 shadow-xl shadow-black/20"
        >
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted">No matches for “{query}”</p>
          ) : (
            results.map((r, i) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  id={`${listboxId}-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  type="button"
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => choose(r)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left",
                    i === activeIndex ? "bg-accent/15" : "hover:bg-surface2"
                  )}
                >
                  <Icon size={16} className="shrink-0 text-muted" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ink">{r.label}</span>
                    <span className="block truncate text-xs text-muted">{r.detail}</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wide text-muted">{r.group}</span>
                </button>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
