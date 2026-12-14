import { Menu, Moon, Sun } from "lucide-react";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { NotificationCenter } from "@/components/layout/NotificationCenter";
import { Toolbar } from "@/components/layout/Toolbar";
import { Button } from "@/components/ui/Button";
import { useDashboardStore } from "@/stores/dashboardStore";

export function Header() {
  const theme = useDashboardStore((s) => s.theme);
  const toggleTheme = useDashboardStore((s) => s.toggleTheme);
  const setSidebarOpen = useDashboardStore((s) => s.setSidebarOpen);

  return (
    <header className="z-20 border-b border-line bg-bg/90 backdrop-blur lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <Button variant="secondary" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
            <Menu size={18} />
          </Button>
          <GlobalSearch />
          <span className="ml-auto hidden rounded-full border border-warn/30 bg-warn/10 px-2.5 py-1 text-[11px] font-medium text-warn md:inline">
            Simulated data
          </span>
          <Button
            variant="secondary"
            size="icon"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </Button>
          <NotificationCenter />
        </div>
        <Toolbar />
      </div>
    </header>
  );
}

