export const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

export const rand = (min: number, max: number): number =>
  min + Math.random() * (max - min);

export const randInt = (min: number, max: number): number =>
  Math.floor(rand(min, max + 1));

/** Standard normal sample (Box-Muller). */
export const gauss = (): number => {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

export const chance = (p: number): boolean => Math.random() < p;

export const pick = <T,>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)] as T;

export const weightedPick = <T,>(items: readonly { item: T; weight: number }[]): T => {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * total;
  for (const entry of items) {
    r -= entry.weight;
    if (r <= 0) return entry.item;
  }
  return (items[items.length - 1] as { item: T }).item;
};

let counter = 0;
export const uid = (prefix: string): string => {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}${counter.toString(36)}`;
};

export const hex = (len: number): string => {
  let out = "";
  for (let i = 0; i < len; i += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
};

