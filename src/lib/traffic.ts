export interface Slice {
  name: string;
  value: number;
  pct: number;
}

type Base = readonly (readonly [string, number])[];

export const TRAFFIC_BASE = {
  sources: [
    ["Direct", 34],
    ["Organic search", 27],
    ["Referral", 14],
    ["Social", 13],
    ["Email", 8],
    ["Paid", 4],
  ],
  devices: [
    ["Desktop", 48],
    ["Mobile", 44],
    ["Tablet", 8],
  ],
  browsers: [
    ["Chrome", 58],
    ["Safari", 19],
    ["Edge", 9],
    ["Firefox", 7],
    ["Samsung Internet", 4],
    ["Other", 3],
  ],
  countries: [
    ["United States", 31],
    ["Germany", 11],
    ["United Kingdom", 9],
    ["India", 8],
    ["Japan", 7],
    ["Brazil", 6],
    ["France", 5],
    ["Canada", 4],
    ["Australia", 3],
    ["Singapore", 3],
    ["Other", 13],
  ],
} as const satisfies Record<string, Base>;

/**
 * Splits `total` across a base distribution with slow deterministic jitter so the charts breathe.
 * Uses largest-remainder rounding so integer values always sum strictly to `total`.
 */
export function distribute(base: Base, total: number, t: number, seed: number): Slice[] {
  const weights = base.map(([, w], i) => w * (1 + 0.06 * Math.sin(t / 45_000 + i * 1.7 + seed)));
  const sum = weights.reduce((s, w) => s + w, 0);
  const exact = weights.map((w) => {
    const share = w / sum;
    const raw = total * share;
    const floored = Math.floor(raw);
    return { share, floored, rem: raw - floored };
  });

  let remainder = Math.max(0, Math.round(total) - exact.reduce((s, e) => s + e.floored, 0));
  const order = exact.map((_, i) => i).sort((a, b) => (exact[b]?.rem ?? 0) - (exact[a]?.rem ?? 0));
  for (let k = 0; k < remainder && k < order.length; k += 1) {
    const idx = order[k] as number;
    const item = exact[idx];
    if (item) item.floored += 1;
  }

  return base.map(([name], i) => {
    const e = exact[i]!;
    return { name, value: e.floored, pct: e.share * 100 };
  });
}

export interface EndpointDef {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  share: number;
  baseMs: number;
  baseErr: number;
}

export const ENDPOINTS: EndpointDef[] = [
  { method: "GET", path: "/api/v2/products", share: 24, baseMs: 64, baseErr: 0.1 },
  { method: "GET", path: "/api/v2/users/me", share: 17, baseMs: 48, baseErr: 0.15 },
  { method: "POST", path: "/api/v2/cart/items", share: 12, baseMs: 96, baseErr: 0.3 },
  { method: "GET", path: "/api/v2/search", share: 11, baseMs: 142, baseErr: 0.4 },
  { method: "POST", path: "/api/v2/auth/token", share: 9, baseMs: 72, baseErr: 0.25 },
  { method: "POST", path: "/api/v2/checkout", share: 6, baseMs: 310, baseErr: 0.8 },
  { method: "GET", path: "/api/v2/orders", share: 6, baseMs: 118, baseErr: 0.3 },
  { method: "PUT", path: "/api/v2/profile", share: 4, baseMs: 88, baseErr: 0.2 },
];

