/** Capability checks shared by every effect. Each effect asks here before it runs. */
const mq = (q: string) => typeof matchMedia !== "undefined" && matchMedia(q).matches;

export const calm = mq("(prefers-reduced-motion: reduce)");
export const coarse = mq("(pointer: coarse)");
export const narrow = typeof innerWidth !== "undefined" && innerWidth < 760;

export function isChromium(): boolean {
  const ua = navigator.userAgent || "";
  const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
  const brands = (nav.userAgentData?.brands ?? []).map((b) => b.brand).join("|");
  return /Chromium/.test(brands) || /Chrome\//.test(ua);
}

let glOk: boolean | undefined;
export function hasWebGL(): boolean {
  if (glOk !== undefined) return glOk;
  try {
    const c = document.createElement("canvas");
    glOk = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    glOk = false;
  }
  return glOk;
}

export type Tier = "high" | "mid" | "low";

/** high: desktop with a decent GPU. mid: phones and tablets. low: old or constrained devices. */
export function deviceTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  if ((nav.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2) return "low";
  if (coarse || narrow) return "mid";
  return "high";
}

export const PARTICLES: Record<Tier, number> = { high: 150_000, mid: 40_000, low: 12_000 };
export const AGENTS: Record<Tier, number> = { high: 3, mid: 2, low: 2 };
export const BURST_SCALE: Record<Tier, number> = { high: 1, mid: 0.5, low: 0.25 };
