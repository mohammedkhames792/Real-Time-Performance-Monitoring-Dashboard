export type TimeRangeKey = "5m" | "15m" | "30m" | "1h" | "6h" | "24h";

export interface TimeRangeOption {
  key: TimeRangeKey;
  label: string;
  short: string;
  ms: number;
}

/** One sample of cluster-wide simulated metrics. Rates are per second. */
export interface MetricPoint {
  t: number;
  rps: number;
  okRps: number;
  failRps: number;
  avgRt: number;
  minRt: number;
  maxRt: number;
  p95: number;
  p99: number;
  cpu: number;
  memUsedGb: number;
  memAvailGb: number;
  memPct: number;
  netIn: number;
  netOut: number;
  bandwidthPct: number;
  errorRate: number;
  activeUsers: number;
  availability: number;
  health: number;
}

export type MetricKey = Exclude<keyof MetricPoint, "t">;

export type Tone = "ok" | "warn" | "crit" | "info" | "neutral";

export type ViewId =
  | "overview"
  | "performance"
  | "infrastructure"
  | "services"
  | "traffic"
  | "alerts"
  | "logs";

export type WidgetId =
  | "kpis"
  | "requests"
  | "latency"
  | "cpu"
  | "memory"
  | "network"
  | "errors"
  | "servers"
  | "alerts"
  | "services";

export type Theme = "dark" | "light";

/* ---------- Servers ---------- */
export type ServerStatus = "healthy" | "warning" | "critical" | "offline";
export type NetStatus = "up" | "degraded" | "down";

export interface ServerSample {
  t: number;
  cpu: number;
  mem: number;
  net: number;
}

export type ServiceId =
  | "api-gateway"
  | "auth-service"
  | "payment-service"
  | "notification-service"
  | "database-service"
  | "background-workers";

export interface Server {
  id: string;
  name: string;
  ip: string;
  region: string;
  serviceId: ServiceId;
  os: string;
  cores: number;
  memTotalGb: number;
  cpu: number;
  mem: number;
  disk: number;
  netStatus: NetStatus;
  netIn: number;
  netOut: number;
  status: ServerStatus;
  bootedAt: number;
  offlineLeft: number;
  degradedLeft: number;
  cpuBias: number;
  memBase: number;
  netShare: number;
  history: ServerSample[];
}

/* ---------- Services ---------- */
export type ServiceStatus = "operational" | "degraded" | "outage";

export interface ServiceCheck {
  name: string;
  ok: boolean;
  ms: number;
}

export interface ServiceSample {
  t: number;
  rt: number;
  err: number;
}

export interface ServiceDef {
  id: ServiceId;
  name: string;
  description: string;
  baseRt: number;
  baseErr: number;
  uptimeBase: number;
  instances: number;
  version: string;
  dependencies: ServiceId[];
  checkEvery: number;
  sensitivity: number;
  share: number;
  checks: string[];
}

export interface ServiceState {
  def: ServiceDef;
  status: ServiceStatus;
  responseMs: number;
  errorRate: number;
  uptimePct: number;
  lastCheckAt: number;
  rpm: number;
  incidentKind: "degraded" | "outage" | null;
  incidentLeft: number;
  checks: ServiceCheck[];
  samples: ServiceSample[];
}

/* ---------- Alerts ---------- */
export type AlertSeverity = "critical" | "warning" | "info";
export type AlertStatus = "active" | "acknowledged" | "resolved";

export interface Alert {
  id: string;
  key: string;
  kind: "rule" | "event";
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  description: string;
  services: ServiceId[];
  source: string;
  metric?: string;
  value?: number;
  threshold?: number;
  unit?: string;
  createdAt: number;
  acknowledgedAt?: number;
  resolvedAt?: number;
  autoResolved?: boolean;
}

export interface AlertCondition {
  key: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  services: ServiceId[];
  source: string;
  metric?: string;
  value?: number;
  threshold?: number;
  unit?: string;
}

/* ---------- Logs ---------- */
export type LogLevel = "INFO" | "WARNING" | "ERROR" | "DEBUG";

export interface LogEntry {
  id: string;
  t: number;
  level: LogLevel;
  service: ServiceId;
  message: string;
  requestId: string;
  host: string;
  durationMs?: number;
}

