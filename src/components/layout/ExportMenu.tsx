import { Activity, Bell, Download, FileText, Server } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Popover } from "@/components/ui/Popover";
import { exportAlerts, exportLogs, exportMetrics, exportServers } from "@/lib/exporters";

const ITEMS = [
  { label: "Performance metrics", hint: "Selected time range", icon: Activity, run: exportMetrics },
  { label: "Server metrics", hint: "Current fleet snapshot", icon: Server, run: exportServers },
  { label: "Alert history", hint: "All alerts and events", icon: Bell, run: exportAlerts },
  { label: "Application logs", hint: "Buffered log lines", icon: FileText, run: exportLogs },
];

export function ExportMenu() {
  return (
    <Popover
      className="w-64"
      trigger={({ toggle, open }) => (
        <Button onClick={toggle} aria-expanded={open} aria-haspopup="menu">
          <Download size={14} /> Export CSV
        </Button>
      )}
    >
      {({ close }) => (
        <div role="menu">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  item.run();
                  close();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-surface2"
              >
                <Icon size={16} className="text-accent" />
                <span>
                  <span className="block text-sm text-ink">{item.label}</span>
                  <span className="block text-xs text-muted">{item.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </Popover>
  );
}

