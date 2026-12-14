import { LayoutGrid, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Inputs";
import { Popover } from "@/components/ui/Popover";
import { WIDGETS } from "@/constants";
import { useDashboardStore } from "@/stores/dashboardStore";

export function WidgetsMenu() {
  const widgets = useDashboardStore((s) => s.widgets);
  const toggleWidget = useDashboardStore((s) => s.toggleWidget);
  const reset = useDashboardStore((s) => s.resetWidgets);

  return (
    <Popover
      className="w-64"
      trigger={({ toggle, open }) => (
        <Button onClick={toggle} aria-expanded={open}>
          <LayoutGrid size={14} /> Widgets
        </Button>
      )}
    >
      {() => (
        <div>
          <div className="flex items-center justify-between px-2.5 py-2">
            <div>
              <div className="text-sm font-semibold text-ink">Overview widgets</div>
              <div className="text-xs text-muted">Show or hide sections</div>
            </div>
            <Button variant="ghost" size="icon" onClick={reset} aria-label="Reset widgets" title="Reset to defaults">
              <RotateCcw size={14} />
            </Button>
          </div>
          <ul>
            {WIDGETS.map((w) => (
              <li key={w.id} className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-surface2">
                <span className="text-sm text-ink">{w.label}</span>
                <Toggle checked={widgets[w.id]} onChange={() => toggleWidget(w.id)} label={`Toggle ${w.label}`} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  );
}

