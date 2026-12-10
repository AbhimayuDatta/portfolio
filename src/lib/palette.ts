import { useSyncExternalStore } from "react";

/**
 * One source of truth for colour. Every surface reads it:
 *  - CSS, through custom properties on :root (--bg, --cu, --ok, ... and --bg-rgb etc. for rgba())
 *  - the hero particles, 3D frame, paper shader and cursor crew, through usePalette()/getPalette()
 * Two independent choices: the accent family (PALETTES, small dot picker in the nav) and the mode (dark or light).
 * getPalette() always returns the surfaces for the active family AND mode, so every consumer follows both.
 */
export type Mode = "dark" | "light";
export type Surface = { bg: string; panel: string; ink: string; mut: string; rule: string; cu: string; cu2: string; ok: string };
export type Palette = Surface & { id: string; name: string; note: string; mode: Mode };
type Def = { id: string; name: string; note: string; dark: Surface; light: Surface };

export const DEFS: Def[] = [
  { id: "amber", name: "Amber", note: "Warm charcoal with amber.",
    dark: { bg: "#121310", panel: "#1a1b17", ink: "#ece9df", mut: "#a39f91", rule: "#34332b", cu: "#e0914f", cu2: "#f2ab6c", ok: "#7bc98f" },
    light: { bg: "#f6f2e8", panel: "#fdfaf2", ink: "#1d1c17", mut: "#5f5a4c", rule: "#d9d1bd", cu: "#a1540f", cu2: "#7d3f06", ok: "#2f7a46" } },
  { id: "indigo-straw", name: "Indigo and straw", note: "Cyanotype blueprint with straw gold.",
    dark: { bg: "#0f1420", panel: "#172033", ink: "#ece6d4", mut: "#9aa3b5", rule: "#2a3550", cu: "#e3b869", cu2: "#f0d7a0", ok: "#6fbf9b" },
    light: { bg: "#eef0f4", panel: "#f9fafc", ink: "#121a2b", mut: "#4d576d", rule: "#cfd5e0", cu: "#86600c", cu2: "#644505", ok: "#1f7a5a" } },
  { id: "vermilion-ink", name: "Vermilion and ink", note: "One hot vermilion. Boldest.",
    dark: { bg: "#121212", panel: "#1b1a19", ink: "#ebe5d6", mut: "#a39f91", rule: "#353230", cu: "#e0472f", cu2: "#d9b88f", ok: "#7fa88a" },
    light: { bg: "#f5f1ea", panel: "#fcfaf5", ink: "#1a1918", mut: "#5d5850", rule: "#dcd5c8", cu: "#c23a22", cu2: "#98260f", ok: "#3d7a50" } },
  { id: "verdigris-copper", name: "Verdigris and copper", note: "Aged metal: green-black with copper.",
    dark: { bg: "#0e1513", panel: "#16201d", ink: "#e8e4d2", mut: "#9aa89f", rule: "#2b3a35", cu: "#c8814a", cu2: "#e1a878", ok: "#7fcf9f" },
    light: { bg: "#eef2ee", panel: "#f8fbf8", ink: "#0f1a17", mut: "#4a5a53", rule: "#cdd9d2", cu: "#a05a22", cu2: "#7a4010", ok: "#23795a" } },
  { id: "wada-12", name: "Soft orange and mint", note: "Wada #12: softer orange, loud mint.",
    dark: { bg: "#121310", panel: "#1a1b17", ink: "#ece9df", mut: "#a39f91", rule: "#34332b", cu: "#d89e72", cu2: "#ecc29f", ok: "#00ce91" },
    light: { bg: "#f6f2e8", panel: "#fdfaf2", ink: "#1d1c17", mut: "#5f5a4c", rule: "#d9d1bd", cu: "#9f5a26", cu2: "#7f4216", ok: "#00704f" } },
  { id: "prussian-persimmon", name: "Prussian and persimmon", note: "Deep blue, bright persimmon.",
    dark: { bg: "#0d1822", panel: "#14232f", ink: "#ece4d2", mut: "#94a3ad", rule: "#2a3a46", cu: "#e8793a", cu2: "#f5a56b", ok: "#7dc4a0" },
    light: { bg: "#edf1f4", panel: "#f8fafc", ink: "#0d1822", mut: "#475965", rule: "#cbd5dc", cu: "#b34810", cu2: "#8e3406", ok: "#23765a" } },
  { id: "moss-ochre", name: "Moss and ochre", note: "Workshop: dark moss with ochre.",
    dark: { bg: "#11140f", panel: "#1a1f16", ink: "#ebe6d0", mut: "#a2a58f", rule: "#33382b", cu: "#cf9c3a", cu2: "#e6c26e", ok: "#9fd08a" },
    light: { bg: "#f2f2e8", panel: "#fbfbf2", ink: "#161a12", mut: "#565a46", rule: "#d6d6c2", cu: "#8c6410", cu2: "#664608", ok: "#3f7a2c" } },
  { id: "plum-apricot", name: "Plum and apricot", note: "Dark plum with apricot.",
    dark: { bg: "#17111a", panel: "#211822", ink: "#efe6df", mut: "#a89aa6", rule: "#3a2d3c", cu: "#f0a070", cu2: "#f7c39d", ok: "#86c9a8" },
    light: { bg: "#f6eff2", panel: "#fcf8fa", ink: "#1f1420", mut: "#62505f", rule: "#dccdd6", cu: "#b04a1e", cu2: "#8a3411", ok: "#2f7a58" } },
];
export const PALETTES = DEFS;

export const hexToRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** 0 to 1 sRGB floats, for shaders that output colour directly */
export const rgb01 = (h: string): [number, number, number] => { const [r, g, b] = hexToRgb(h); return [r / 255, g / 255, b / 255]; };
export const mixHex = (a: string, b: string, t: number): string => {
  const x = hexToRgb(a), y = hexToRgb(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};


const FAM = "palette-test", MODE = "theme";
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* storage blocked */ } };
const sysMode = (): Mode => (typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

let famId = DEFS.find((d) => d.id === read(FAM))?.id ?? DEFS[0].id;
let explicit = ((): Mode | null => { const m = read(MODE); return m === "light" || m === "dark" ? m : null; })();
let mode: Mode = explicit ?? sysMode();
const cache = new Map<string, Palette>();
const resolve = (id: string, m: Mode): Palette => {
  const k = id + m;
  let p = cache.get(k);
  if (!p) { const d = DEFS.find((x) => x.id === id)!; p = { id: d.id, name: d.name, note: d.note, mode: m, ...d[m] }; cache.set(k, p); }
  return p;
};
let current = resolve(famId, mode);
const subs = new Set<() => void>();

export function applyPalette(p: Palette = current) {
  const root = document.documentElement, s = root.style;
  (["bg", "panel", "ink", "mut", "rule", "cu", "cu2", "ok"] as const).forEach((k) => s.setProperty("--" + k, p[k]));
  (["bg", "ink", "cu", "ok"] as const).forEach((k) => s.setProperty(`--${k}-rgb`, hexToRgb(p[k]).join(",")));
  root.dataset.theme = p.mode;
  root.style.colorScheme = p.mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", p.bg);
}
function commit() {
  const next = resolve(famId, mode);
  if (next === current) return;
  current = next;
  applyPalette(next);
  subs.forEach((f) => f());
}
export function setPalette(id: string) {
  if (!DEFS.some((d) => d.id === id)) return;
  famId = id; write(FAM, id); commit();
}
export function setMode(m: Mode) { explicit = m; mode = m; write(MODE, m); commit(); }
export const toggleMode = () => setMode(mode === "dark" ? "light" : "dark");
// until the visitor chooses, follow the operating system live
if (typeof matchMedia !== "undefined") {
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { if (explicit === null) { mode = sysMode(); commit(); } });
}
export const getPalette = () => current;
export const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const usePalette = () => useSyncExternalStore(subscribe, getPalette);
