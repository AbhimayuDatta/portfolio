import { useEffect, useRef } from "react";
import { startAgents } from "./agents";
import { startPhysics } from "./physics";
import { AGENTS, BURST_SCALE, calm, deviceTier } from "../lib/env";
import { getPalette } from "../lib/palette";

/** Mounts the cursor crew and the click-momentum physics once the page content exists. */
export function PageFx() {
  const overlay = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const stopPhys = startPhysics();
    const stopAgents = startAgents(overlay.current!, AGENTS[deviceTier()]);
    return () => { stopPhys(); stopAgents(); };
  }, []);
  return <div className="agents" ref={overlay} aria-hidden="true" />;
}

type P = { x: number; y: number; vx: number; vy: number; t: number; life: number; s: number; col: string; gx: number; gy: number; sx: number; sy: number; gather: boolean };

/**
 * Particle disintegration for moments that mean something:
 *  "burst"  : the maze robot reached the finish, so the path breaks into sparks
 *  "gather" : a search finished, so particles pull together over the result panel
 * Anything can fire one with window.dispatchEvent(new CustomEvent("fx:burst", { detail }))
 * Reduced motion gets a single soft outline fade instead.
 */
export function BurstLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const resize = () => {
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);
    const scale = BURST_SCALE[deviceTier()];
    let ps: P[] = [], raf = 0, last = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps = ps.filter((p) => (p.t += dt) < p.life);
      for (const p of ps) {
        const u = p.t / p.life;
        if (p.gather) {
          const e = 1 - Math.pow(1 - u, 3);
          p.x = p.sx + (p.gx - p.sx) * e; p.y = p.sy + (p.gy - p.sy) * e;
          ctx.globalAlpha = Math.sin(Math.PI * u) * 0.85;
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt;
          const drag = Math.exp(-2.4 * dt); p.vx *= drag; p.vy *= drag;
          ctx.globalAlpha = (1 - u) * 0.9;
        }
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      ctx.globalAlpha = 1;
      raf = ps.length ? requestAnimationFrame(draw) : 0;
      if (!ps.length) ctx.clearRect(0, 0, innerWidth, innerHeight);
    };

    const on = (e: Event) => {
      const d = (e as CustomEvent).detail as { kind: string; x: number; y: number; color: string; n: number; spread: number };
      if (calm) {
        document.elementFromPoint(d.x, d.y)?.closest(".w")?.animate(
          [{ boxShadow: "0 0 0 0 rgba(123,201,143,0)" }, { boxShadow: "0 0 0 3px rgba(123,201,143,.55)" }, { boxShadow: "0 0 0 0 rgba(123,201,143,0)" }],
          { duration: 900 },
        );
        return;
      }
      const n = Math.round(d.n * scale);
      const pl = getPalette(), cols = [d.color, pl.ink, pl.cu2];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const col = cols[(Math.random() * cols.length) | 0];
        if (d.kind === "gather") {
          const R = d.spread * (0.7 + Math.random() * 0.5);
          const sx = d.x + Math.cos(a) * R, sy = d.y + Math.sin(a) * R * 0.6;
          ps.push({ x: sx, y: sy, sx, sy, gx: d.x + (Math.random() - 0.5) * d.spread * 0.5, gy: d.y + (Math.random() - 0.5) * 30, vx: 0, vy: 0, t: 0, life: 0.8 + Math.random() * 0.3, s: 1.5 + Math.random() * 1.5, col, gather: true });
        } else {
          const sp = Math.random() * d.spread;
          ps.push({ x: d.x, y: d.y, sx: 0, sy: 0, gx: 0, gy: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, t: 0, life: 0.7 + Math.random() * 0.6, s: 1.5 + Math.random() * 2, col, gather: false });
        }
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); }
    };
    addEventListener("fx:burst", on);
    return () => { removeEventListener("fx:burst", on); removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas className="burst" ref={ref} aria-hidden="true" />;
}
