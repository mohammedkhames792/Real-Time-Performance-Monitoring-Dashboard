import { SERVICE_DEFS, SERVICE_IDS } from "@/constants/services";
import { hex, pick, randInt, uid, weightedPick } from "@/lib/random";
import type { LogEntry, LogLevel, ServiceId } from "@/types";

const ms = () => randInt(6, 480);
const slow = () => randInt(800, 4200);
const ip = () => `203.0.113.${randInt(2, 250)}`;
const tx = () => `tx_${hex(10)}`;
const job = () => pick(["email.digest", "invoice.render", "cache.warm", "report.export", "search.reindex", "webhook.retry"]);

type Template = () => string;
type Templates = Record<LogLevel, Template[]>;

const TEMPLATES: Record<ServiceId, Templates> = {
  "api-gateway": {
    INFO: [
      () => `GET /api/v2/products 200 ${ms()}ms`,
      () => `POST /api/v2/orders 201 ${ms()}ms`,
      () => `GET /api/v2/users/me 200 ${ms()}ms`,
      () => `Route table refreshed (${randInt(120, 140)} routes)`,
    ],
    DEBUG: [
      () => `Upstream pool: ${randInt(12, 60)} idle connections`,
      () => `TLS session resumed for client ${ip()}`,
    ],
    WARNING: [
      () => `Upstream latency elevated: ${slow()}ms on /api/v2/search`,
      () => `Rate limit threshold reached for client ${ip()}`,
    ],
    ERROR: [
      () => `502 Bad Gateway from upstream payment-service after ${slow()}ms`,
      () => `Upstream timeout after 30000ms on POST /api/v2/checkout`,
    ],
  },
  "auth-service": {
    INFO: [
      () => `Session created for user_${randInt(1000, 99999)}`,
      () => `Access token refreshed for user_${randInt(1000, 99999)} in ${ms()}ms`,
      () => `Signing key rotation check passed`,
    ],
    DEBUG: [
      () => `Session cache hit ratio ${randInt(88, 99)}%`,
      () => `JWKS cache validated (${randInt(2, 4)} keys)`,
    ],
    WARNING: [
      () => `Repeated failed sign-ins from ${ip()} (${randInt(5, 12)} attempts)`,
      () => `Session store latency ${slow()}ms`,
    ],
    ERROR: [
      () => `Token validation failed: signature mismatch for client ${ip()}`,
      () => `Session store read timeout after ${randInt(2000, 5000)}ms`,
    ],
  },
  "payment-service": {
    INFO: [
      () => `Payment ${tx()} authorized in ${randInt(120, 640)}ms`,
      () => `Refund ${tx()} processed`,
      () => `Webhook delivered to merchant m_${randInt(100, 999)}`,
    ],
    DEBUG: [
      () => `Idempotency key ${hex(12)} cache hit`,
      () => `Provider connection pool size ${randInt(10, 40)}`,
    ],
    WARNING: [
      () => `Retrying provider call (attempt 2/3) for ${tx()}`,
      () => `Provider response time ${slow()}ms exceeds SLO`,
    ],
    ERROR: [
      () => `Payment ${tx()} declined: provider gateway timeout`,
      () => `Webhook delivery failed for merchant m_${randInt(100, 999)}: HTTP 503`,
    ],
  },
  "notification-service": {
    INFO: [
      () => `Email batch dispatched: ${randInt(40, 400)} messages`,
      () => `Push notification queued for ${randInt(100, 5000)} recipients`,
      () => `SMS delivered in ${ms()}ms`,
    ],
    DEBUG: [
      () => `Template cache hit: order_confirmation_v${randInt(1, 6)}`,
      () => `Dedup window skipped ${randInt(1, 30)} duplicates`,
    ],
    WARNING: [
      () => `SMTP relay slow response ${slow()}ms`,
      () => `Push gateway throttling: ${randInt(5, 30)} requests deferred`,
    ],
    ERROR: [
      () => `Failed to deliver SMS to +1-555-01${randInt(10, 99)}: provider 503`,
      () => `Email bounce rate above threshold on campaign c_${randInt(100, 999)}`,
    ],
  },
  "database-service": {
    INFO: [
      () => `Checkpoint completed in ${randInt(200, 900)}ms`,
      () => `Replication lag ${randInt(1, 40)}ms`,
      () => `Autovacuum finished on table orders`,
    ],
    DEBUG: [
      () => `Query plan cached for stmt_${randInt(1000, 9999)}`,
      () => `Connection pool: ${randInt(20, 80)} active / 120 max`,
    ],
    WARNING: [
      () => `Slow query (${slow()}ms): SELECT * FROM orders WHERE status = $1`,
      () => `Connection pool at ${randInt(82, 94)}% capacity`,
    ],
    ERROR: [
      () => `Deadlock detected on table orders; transaction rolled back`,
      () => `Replica read timeout after ${randInt(3000, 8000)}ms`,
    ],
  },
  "background-workers": {
    INFO: [
      () => `Job ${job()} completed in ${randInt(40, 2400)}ms`,
      () => `Queue depth: default=${randInt(0, 220)} priority=${randInt(0, 30)}`,
      () => `Scheduler tick: ${randInt(2, 12)} jobs enqueued`,
    ],
    DEBUG: [
      () => `Worker w-${randInt(1, 8)} polling queue "default"`,
      () => `Lease renewed for job ${hex(8)}`,
    ],
    WARNING: [
      () => `Job ${job()} retry ${randInt(1, 4)}/5`,
      () => `Dead-letter queue size ${randInt(3, 40)}`,
    ],
    ERROR: [
      () => `Job ${job()} failed: upstream timeout`,
      () => `Worker w-${randInt(1, 8)} lost heartbeat; job requeued`,
    ],
  },
};

const hostFor = (service: ServiceId): string => {
  const prefix = SERVICE_DEFS.find((d) => d.id === service)?.id.split("-")[0] ?? "node";
  return `${prefix}-${pick(["use1", "euw1", "usw2", "euc1"])}-0${randInt(1, 3)}`;
};

export function makeLog(t: number, service: ServiceId, level: LogLevel, message: string): LogEntry {
  return {
    id: uid("log"),
    t,
    level,
    service,
    message,
    requestId: `req_${hex(10)}`,
    host: hostFor(service),
    durationMs: level === "INFO" || level === "WARNING" ? ms() : undefined,
  };
}

export function generateLogs(t: number, count: number, errorRate: number): LogEntry[] {
  const out: LogEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    const level = weightedPick<LogLevel>([
      { item: "INFO", weight: 58 },
      { item: "DEBUG", weight: 20 },
      { item: "WARNING", weight: 10 + errorRate * 4 },
      { item: "ERROR", weight: 3 + errorRate * 6 },
    ]);
    const service = pick(SERVICE_IDS);
    const message = pick(TEMPLATES[service][level])();
    out.push(makeLog(t - (count - i) * 37 - randInt(0, 30), service, level, message));
  }
  return out;
}

/** Newest-first seed of historical log lines. */
export function seedLogs(now: number, count: number): LogEntry[] {
  const logs: LogEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    logs.push(...generateLogs(now - i * 2500, 1, 0.5));
  }
  return logs.sort((a, b) => b.t - a.t);
}

