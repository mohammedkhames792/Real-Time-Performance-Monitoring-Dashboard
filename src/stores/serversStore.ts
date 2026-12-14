import { create } from "zustand";
import { createServers, takeOffline } from "@/services/serverSimulator";
import type { Server, ServerStatus } from "@/types";

export type ServerSort = "cpu" | "mem" | "disk" | "name" | "uptime";

interface ServersState {
  servers: Server[];
  selectedId: string | null;
  query: string;
  statusFilter: ServerStatus | "all";
  sortBy: ServerSort;
  setServers: (servers: Server[]) => void;
  select: (id: string | null) => void;
  setQuery: (q: string) => void;
  setStatusFilter: (s: ServerStatus | "all") => void;
  setSortBy: (s: ServerSort) => void;
  forceOffline: (id: string, seconds: number) => void;
}

export const useServersStore = create<ServersState>()((set) => ({
  servers: createServers(Date.now()),
  selectedId: null,
  query: "",
  statusFilter: "all",
  sortBy: "cpu",
  setServers: (servers) => set({ servers }),
  select: (selectedId) => set({ selectedId }),
  setQuery: (query) => set({ query }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setSortBy: (sortBy) => set({ sortBy }),
  forceOffline: (id, seconds) =>
    set((s) => ({
      servers: s.servers.map((srv) => (srv.id === id ? takeOffline(srv, seconds) : srv)),
    })),
}));

