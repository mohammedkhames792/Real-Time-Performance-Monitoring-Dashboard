import { create } from "zustand";
import { createServices, runHealthCheck } from "@/services/serviceSimulator";
import type { ServiceId, ServiceState } from "@/types";

interface ServicesState {
  services: ServiceState[];
  selectedId: ServiceId | null;
  setServices: (services: ServiceState[]) => void;
  select: (id: ServiceId | null) => void;
  runCheck: (id: ServiceId) => void;
}

export const useServicesStore = create<ServicesState>()((set) => ({
  services: createServices(Date.now()),
  selectedId: null,
  setServices: (services) => set({ services }),
  select: (selectedId) => set({ selectedId }),
  runCheck: (id) =>
    set((s) => ({
      services: s.services.map((svc) => (svc.def.id === id ? runHealthCheck(svc, Date.now()) : svc)),
    })),
}));

