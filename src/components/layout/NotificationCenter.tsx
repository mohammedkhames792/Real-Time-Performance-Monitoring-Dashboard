import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { StatusDot } from "@/components/ui/Badge";
import { Popover } from "@/components/ui/Popover";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { severityTone } from "@/lib/tone";
import { useAlertsStore } from "@/stores/alertsStore";
import { useDashboardStore } from "@/stores/dashboardStore";

export function NotificationCenter() {
  const alerts = useAlertsStore((s) => s.alerts);
  const acknowledgeAll = useAlertsStore((s) => s.acknowledgeAll);
  const setView = useDashboardStore((s) => s.setView);
  const unread = alerts.filter((a) => a.status === "active");
  const recent = alerts.filter((a) => a.status !== "resolved").slice(0, 7);

  return (
    <Popover
      className="w-[22rem]"
      trigger={({ toggle, open }) => (
        <Button variant="secondary" size="icon" onClick={toggle} aria-label={`Notifications (${unread.length} unread)`} aria-expanded={open} className="relative">
          <Bell size={17} />
          {unread.length > 0 ? (
            <span className="tabular absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crit px-1 text-[10px] font-semibold text-white">
              {unread.length > 99 ? "99+" : unread.length}
            </span>
          ) : null}
        </Button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="flex items-center justify-between px-2.5 py-2">
            <span className="text-sm font-semibold text-ink">Notifications</span>
            <Button
              variant="ghost"
              disabled={unread.length === 0}
              onClick={() => {
                acknowledgeAll();
                toast.success("All notifications acknowledged");
              }}
            >
              <CheckCheck size={14} /> Acknowledge all
            </Button>
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {recent.length === 0 ? (
              <li className="px-3 py-8 text-center text-sm text-muted">You&apos;re all caught up.</li>
            ) : (
              recent.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setView("alerts");
                      const st = useAlertsStore.getState();
                      st.setStatus("all");
                      st.setSeverity("all");
                      st.select(a.id);
                      close();
                    }}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-surface2"
                  >
                    <StatusDot tone={severityTone(a.severity)} className="mt-1.5" pulse={a.status === "active"} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm ${a.status === "active" ? "font-medium text-ink" : "text-muted"}`}>{a.title}</span>
                      <span className="block text-xs text-muted">
                        {a.severity} · <RelativeTime ts={a.createdAt} />
                      </span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
          <div className="border-t border-line p-1.5">
            <Button
              variant="ghost"
              className="w-full justify-center"
              onClick={() => {
                setView("alerts");
                close();
              }}
            >
              View all alerts
            </Button>
          </div>
        </div>
      )}
    </Popover>
  );
}

