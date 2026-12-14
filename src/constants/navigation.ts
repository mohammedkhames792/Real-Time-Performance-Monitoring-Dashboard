import { Activity, Bell, FileText, Gauge, Globe2, HeartPulse, Server } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ViewId } from "@/types";

export interface NavItem {
  id: ViewId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", description: "Live health and key metrics at a glance", icon: Gauge },
  { id: "performance", label: "Performance", description: "Advanced time-series analytics", icon: Activity },
  { id: "infrastructure", label: "Infrastructure", description: "Servers, resources and fleet status", icon: Server },
  { id: "services", label: "Services", description: "Application service health and checks", icon: HeartPulse },
  { id: "traffic", label: "Traffic", description: "Users, sources, geography and endpoints", icon: Globe2 },
  { id: "alerts", label: "Alerts", description: "Incident feed and alert management", icon: Bell },
  { id: "logs", label: "Logs", description: "Live application log explorer", icon: FileText },
];

