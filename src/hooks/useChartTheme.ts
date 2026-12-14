import { useDashboardStore } from "@/stores/dashboardStore";

export interface ChartTheme {
  grid: string;
  tick: string;
  cursor: string;
}

const DARK: ChartTheme = { grid: "rgba(148,163,184,0.12)", tick: "#9CA3AF", cursor: "rgba(148,163,184,0.35)" };
const LIGHT: ChartTheme = { grid: "rgba(15,23,42,0.09)", tick: "#64748B", cursor: "rgba(15,23,42,0.3)" };

export function useChartTheme(): ChartTheme {
  const theme = useDashboardStore((s) => s.theme);
  return theme === "dark" ? DARK : LIGHT;
}

