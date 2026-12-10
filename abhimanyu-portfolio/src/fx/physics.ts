import { calm, coarse } from "../lib/env";

/**
 * Object Click Momentum.
 * Every element with [data-phys] becomes its own little rigid body: it has a mass (from its size, or data-mass),
 * its own spring stiffness and damping, and it only moves through CSS variables (--px, --py, --pr),
 * so clicks, links and text selection keep working exactly as before.
 *  - the cursor shoves nearby bodies, harder the faster it moves
 *  - any click or tap sends a shockwave through bodies within 230px; the one you hit takes a direct kick and spins
 *  - data-phys="magnet" bodies lean toward the cursor instead (used on buttons)
 *  - data-phys="light" bodies react in a smaller radius (used on small chips)
 * Bodies fall asleep when still, and the loop stops when nothing moves.
 */
type Mode = "free" | "light" | "magnet";
type Body = {
  el: HTMLElement; mode: Mode; m: number; k: number; c: number;
  x: number; y: number; vx: number; vy: number; r: number; vr: number;
  vis: boolean; awake: boolean; max: number;
};

const hash = (i: number, salt: number) => (((i + 1) * 2654435761 + salt * 40503) >>> 0) / 4294967296;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function startPhysics(): () => void {
  if (calm) return () => {};
  const els = Array.from(document.querySelectorAll<HTMLElement>("[data-phys]"));
  const bodies: Body[] = els.map((el, i) => {
    const rect = el.getBoundingClientRect();
    const mode = (el.dataset.phys as Mode) || "free";
    const m = Number(el.dataset.mass) || clamp((rect.width * rect.height) / 7000, 0.7, 5);
    const k = 90 + hash(i, 1) * 130;
    const zeta = 0.16 + hash(i, 2) * 0.3; // every body gets its own bounciness
    return {
      el, mode, m, k, c: 2 * zeta * Math.sqrt(k * m),
      x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, vis: false, awake: false,
      max: mode === "light" ? 26 : mode === "magnet" ? 12 : 42,
    };
  });

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      const b = bodies.find((x) => x.el === e.target);
      if (b) b.vis = e.isIntersecting;
    }),
    { rootMargin: "120px" },
  );
  bodies.forEach((b) => io.observe(b.el));

  let mx = -1e4, my = -1e4, speed = 0, lastMove = 0, lastT = 0, raf = 0, last = 0;

  const loop = (t: number) => {
    const dt = Math.min((t - last) / 1000, 1 / 30) || 1 / 60;
    last = t;
    const recent = t - lastMove < 260;
    speed *= recent ? 0.93 : 0.8;
    let anyAwake = false;
    for (const b of bodies) {
      if (!b.vis) continue;
      if (recent && !coarse) {
        const rect = b.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 - b.x, cy = rect.top + rect.height / 2 - b.y;
        const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy) || 1;
        if (b.mode === "magnet") {
          if (d < 170) {
            b.vx += (clamp((mx - cx) * 0.3, -12, 12) - b.x) * 6 * dt;
            b.vy += (clamp((my - cy) * 0.3, -12, 12) - b.y) * 6 * dt;
            b.awake = true;
          }
        } else {
          const R = b.mode === "light" ? 90 : 150;
          if (d < R) {
            const f = 1 - d / R;
            const push = (60 + Math.min(speed, 2500) * 0.28) * f * f * 14;
            b.vx += ((dx / d) * push * dt) / b.m;
            b.vy += ((dy / d) * push * dt) / b.m;
            b.vr += ((dx > 0 ? 1 : -1) * push * 0.5 * dt) / b.m;
            b.awake = true;
          }
        }
      }
      if (!b.awake) continue;
      const ax = (-b.k * b.x - b.c * b.vx) / b.m;
      const ay = (-b.k * b.y - b.c * b.vy) / b.m;
      const ar = (-b.k * 0.5 * b.r - b.c * 0.35 * b.vr) / b.m;
      b.vx += ax * dt; b.vy += ay * dt; b.vr += ar * dt;
      b.x = clamp(b.x + b.vx * dt, -b.max, b.max);
      b.y = clamp(b.y + b.vy * dt, -b.max, b.max);
      b.r = clamp(b.r + b.vr * dt, -14, 14);
      const still = Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.r) + Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vr) < 0.05;
      const s = b.el.style;
      if (still) {
        b.x = b.y = b.r = b.vx = b.vy = b.vr = 0;
        b.awake = false;
        s.setProperty("--px", "0px"); s.setProperty("--py", "0px"); s.setProperty("--pr", "0deg");
      } else {
        anyAwake = true;
        s.setProperty("--px", b.x.toFixed(2) + "px");
        s.setProperty("--py", b.y.toFixed(2) + "px");
        s.setProperty("--pr", b.r.toFixed(2) + "deg");
      }
    }
    raf = anyAwake || recent ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };

  const onMove = (e: PointerEvent) => {
    const now = performance.now();
    const dt = Math.max(1, now - lastT);
    speed = speed * 0.6 + ((Math.hypot(e.clientX - mx, e.clientY - my) / dt) * 1000) * 0.4;
    lastT = now; lastMove = now; mx = e.clientX; my = e.clientY;
    kick();
  };

  // a click or tap is an impulse: it shoves everything nearby, and the body you hit takes a direct kick
  const onDown = (e: PointerEvent) => {
    const px = e.clientX, py = e.clientY, hit = e.target as Node;
    for (const b of bodies) {
      if (!b.vis) continue;
      const rect = b.el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2 - b.x, cy = rect.top + rect.height / 2 - b.y;
      const dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy) || 1;
      const gain = b.mode === "magnet" ? 0.35 : 1;
      if (d < 230) {
        const f = 1 - d / 230;
        b.vx += ((dx / d) * 520 * f * gain) / b.m;
        b.vy += ((dy / d) * 520 * f * gain) / b.m;
        b.vr += ((dx > 0 ? 1 : -1) * 220 * f * gain) / b.m;
        b.awake = true;
      }
      if (b.el.contains(hit)) {
        const a = Math.random() * Math.PI * 2;
        b.vx += (Math.cos(a) * 380 * gain) / b.m;
        b.vy += (Math.sin(a) * 380 * gain) / b.m;
        b.vr += ((Math.random() - 0.5) * 520 * gain) / b.m;
        b.awake = true;
      }
    }
    lastMove = performance.now();
    kick();
  };

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true, capture: true });
  return () => {
    removeEventListener("pointermove", onMove);
    removeEventListener("pointerdown", onDown, { capture: true });
    cancelAnimationFrame(raf);
    io.disconnect();
    bodies.forEach((b) => {
      b.el.style.removeProperty("--px"); b.el.style.removeProperty("--py"); b.el.style.removeProperty("--pr");
    });
  };
}
