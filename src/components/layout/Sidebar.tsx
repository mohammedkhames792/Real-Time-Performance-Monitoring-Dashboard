import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FlaskConical, Radio, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NAV_ITEMS } from "@/constants/navigation";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { cn } from "@/utils/cn";

function NavList() {
  const view = useDashboardStore((s) => s.view);
  const setView = useDashboardStore((s) => s.setView);
  const activeAlerts = useAlertsStore((s) => s.alerts.filter((a) => a.status === "active" && a.severity !== "info").length);

  return (
    <nav aria-label="Primary" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const active = item.id === view;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => setView(item.id)}
            className={cn(
              "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors",
              active ? "bg-accent/15 text-ink ring-1 ring-accent/40" : "text-muted hover:bg-surface2 hover:text-ink"
            )}
          >
            <Icon size={18} className={active ? "text-accent" : "group-hover:text-ink"} />
            <span className="flex-1">{item.label}</span>
            {item.id === "alerts" && activeAlerts > 0 ? (
              <span className="tabular rounded-full bg-crit px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                {activeAlerts}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

function Brand({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2.5 border-b border-line px-5 py-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-violet-500 text-white shadow-lg shadow-accent/30">
          <Radio size={18} />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight text-ink">Pulse</div>
          <div className="text-[11px] leading-tight text-muted">Performance Monitor</div>
        </div>
      </div>
      {onClose ? (
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close navigation" className="lg:hidden">
          <X size={18} />
        </Button>
      ) : null}
    </div>
  );
}

function SimulationNote() {
  return (
    <div className="m-3 rounded-lg border border-warn/30 bg-warn/10 p-3 text-[11px] leading-relaxed text-muted">
      <div className="mb-1 flex items-center gap-1.5 font-semibold text-warn">
        <FlaskConical size={13} /> Simulation mode
      </div>
      All metrics, servers, alerts and logs are generated locally in your browser. No real infrastructure is monitored.
    </div>
  );
}

export function Sidebar() {
  const open = useDashboardStore((s) => s.sidebarOpen);
  const setOpen = useDashboardStore((s) => s.setSidebarOpen);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <Brand />
        <NavList />
        <SimulationNote />
      </aside>

      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
            >
              <Brand onClose={() => setOpen(false)} />
              <NavList />
              <SimulationNote />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
