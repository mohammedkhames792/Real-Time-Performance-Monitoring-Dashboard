import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_WIDGETS, TIME_RANGES } from "@/constants";
import { NAV_ITEMS } from "@/constants/navigation";
import type { Theme, TimeRangeKey, ViewId, WidgetId } from "@/types";

interface DashboardState {
  theme: Theme;
  view: ViewId;
  timeRange: TimeRangeKey;
  widgets: Record<WidgetId, boolean>;
  sidebarOpen: boolean;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setView: (v: ViewId) => void;
  setTimeRange: (r: TimeRangeKey) => void;
  toggleWidget: (id: WidgetId) => void;
  resetWidgets: () => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      theme: "dark",
      view: "overview",
      timeRange: "15m",
      widgets: DEFAULT_WIDGETS,
      sidebarOpen: false,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setView: (view) => set({ view, sidebarOpen: false }),
      setTimeRange: (timeRange) => set({ timeRange }),
      toggleWidget: (id) => set((s) => ({ widgets: { ...s.widgets, [id]: !s.widgets[id] } })),
      resetWidgets: () => set({ widgets: DEFAULT_WIDGETS }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: "pulse-dashboard-prefs",
      partialize: (s) => ({ theme: s.theme, view: s.view, timeRange: s.timeRange, widgets: s.widgets }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<DashboardState>;
        const validView = NAV_ITEMS.some((n) => n.id === p.view) ? (p.view as ViewId) : current.view;
        return {
          ...current,
          theme: p.theme === "light" ? "light" : "dark",
          view: validView,
          timeRange: TIME_RANGES.some((r) => r.key === p.timeRange) ? (p.timeRange as TimeRangeKey) : current.timeRange,
          widgets: { ...DEFAULT_WIDGETS, ...(p.widgets ?? {}) },
        };
      },
    }
  )
);

