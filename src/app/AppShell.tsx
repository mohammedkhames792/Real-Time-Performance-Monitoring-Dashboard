import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "sonner";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { useMonitoringEngine } from "@/hooks/useMonitoringEngine";
import { useDashboardStore } from "@/stores/dashboardStore";
import { ViewRouter } from "@/app/ViewRouter";

export function AppShell() {
  useMonitoringEngine();
  const theme = useDashboardStore((s) => s.theme);
  const view = useDashboardStore((s) => s.view);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f1f5f9" : "#080d18");
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [view]);

  return (
    <div className="min-h-full bg-bg text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <Sidebar />
      <div className="flex min-h-full flex-col lg:pl-64">
        <Header />
        <main id="main-content" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
          <ErrorBoundary resetKey={view}>
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <ViewRouter view={view} />
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
        <footer className="border-t border-line px-6 py-4 text-center text-xs text-muted">
          Pulse is a frontend-only simulation. Metrics, servers, alerts and logs are synthetic and generated in your browser.
        </footer>
      </div>
      <Toaster theme={theme} position="bottom-right" visibleToasts={3} closeButton richColors />
    </div>
  );
}
