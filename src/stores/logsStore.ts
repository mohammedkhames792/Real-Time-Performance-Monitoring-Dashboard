import { create } from "zustand";
import { seedLogs } from "@/services/logGenerator";
import type { LogEntry, LogLevel, ServiceId } from "@/types";

const MAX_LOGS = 1000;

interface LogsState {
  logs: LogEntry[]; // newest first
  pending: LogEntry[];
  streaming: boolean;
  query: string;
  level: LogLevel | "ALL";
  service: ServiceId | "all";
  push: (entries: LogEntry[]) => void;
  setStreaming: (on: boolean) => void;
  clear: () => void;
  setQuery: (q: string) => void;
  setLevel: (l: LogLevel | "ALL") => void;
  setService: (s: ServiceId | "all") => void;
}

export const useLogsStore = create<LogsState>()((set) => ({
  logs: seedLogs(Date.now(), 160),
  pending: [],
  streaming: true,
  query: "",
  level: "ALL",
  service: "all",
  push: (entries) =>
    set((s) => {
      const ordered = [...entries].sort((a, b) => b.t - a.t);
      if (s.streaming) return { logs: [...ordered, ...s.logs].slice(0, MAX_LOGS) };
      return { pending: [...ordered, ...s.pending].slice(0, MAX_LOGS) };
    }),
  setStreaming: (on) =>
    set((s) =>
      on
        ? { streaming: true, logs: [...s.pending, ...s.logs].slice(0, MAX_LOGS), pending: [] }
        : { streaming: false }
    ),
  clear: () => set({ logs: [], pending: [] }),
  setQuery: (query) => set({ query }),
  setLevel: (level) => set({ level }),
  setService: (service) => set({ service }),
}));

