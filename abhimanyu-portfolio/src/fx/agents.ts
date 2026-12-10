import { calm } from "../lib/env";

/**
 * Agentic Scroll, reimagined.
 * A [data-build] card does not exist on screen until a cursor makes it: the cursor flies to the card's top-left corner,
 * drags out a frame to its bottom-right corner, and the card's content appears inside the frame as it grows.
 * The cursor's tag is the name of the card it is making (the data-build value), nothing else.
 * Cursors only exist while they are building, so nothing hovers around the page.
 * Native scrolling is never touched. A card that scrolls past, or waits more than ~1.2 s for a free cursor, is finished at once.
 * Reduced motion, no JS, or any error: everything is simply shown.
 */
const COLORS = ["var(--cu)", "var(--ok)", "var(--cu2)"];

type T = { el: HTMLElement; label: string; built: boolean; claimed: boolean; seen: number; r: DOMRect };
type A = {
  el: HTMLElement; tag: HTMLElement; frame: HTMLElement; x: number; y: number;
  state: "idle" | "go" | "draw"; tgt: T | null; t0: number; dur: number;
};

const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function startAgents(overlay: HTMLElement, count: number): () => void {
  const targets: T[] = Array.from(document.querySelectorAll<HTMLElement>("[data-build]")).map((el) => ({
    el, label: el.dataset.build || "card", built: false, claimed: false, seen: 0, r: el.getBoundingClientRect(),
  }));
  targets.forEach((t) => t.el.classList.remove("built", "building")); // StrictMode runs effects twice
  const showAll = () => targets.forEach((t) => { t.el.classList.remove("building"); t.el.classList.add("built"); });
  if (calm || !targets.length) { showAll(); return () => {}; }

  const root = document.documentElement;
  root.classList.add("fx");
  const n = Math.max(1, count > 3 ? 3 : count);

  const agents: A[] = Array.from({ length: n }, (_, i) => {
    const el = document.createElement("div");
    el.className = "agent idle";
    el.style.setProperty("--c", COLORS[i % COLORS.length]);
    el.innerHTML = '<svg viewBox="0 0 16 20" width="16" height="20" aria-hidden="true"><path d="M1 1l13 8-6 1.6L5.4 17z" fill="currentColor" stroke="var(--bg)" stroke-width="1.2" stroke-linejoin="round"/></svg><span></span>';
    const frame = document.createElement("div");
    frame.className = "agent-frame";
    frame.style.setProperty("--c", COLORS[i % COLORS.length]);
    frame.style.opacity = "0";
    overlay.appendChild(frame);
    overlay.appendChild(el);
    return { el, tag: el.querySelector("span") as HTMLElement, frame, x: innerWidth + 30, y: innerHeight * 0.5, state: "idle", tgt: null, t0: 0, dur: 0 };
  });

  const setReveal = (t: T, bx: number, by: number) => {
    t.el.style.setProperty("--bx", bx.toFixed(3));
    t.el.style.setProperty("--by", by.toFixed(3));
  };
  const release = (a: A) => {
    a.tgt = null; a.state = "idle";
    a.el.classList.add("idle");
    a.frame.style.opacity = "0";
  };
  const finish = (t: T) => {
    if (t.built) return;
    t.built = true;
    t.el.classList.remove("building");
    t.el.classList.add("built");
    t.el.style.removeProperty("--bx"); t.el.style.removeProperty("--by");
    const a = agents.find((g) => g.tgt === t);
    if (a) release(a);
  };
  const clampY = (y: number) => Math.max(10, Math.min(innerHeight - 26, y));

  let raf = 0, last = performance.now();
  const loop = (now: number) => {
    try {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const vh = innerHeight, vw = innerWidth;
      let remaining = 0;
      for (const t of targets) {
        if (t.built) continue;
        remaining++;
        t.r = t.el.getBoundingClientRect();
        const inView = t.r.top < vh * 0.9 && t.r.bottom > 0;
        if (t.r.bottom <= 0) finish(t);
        else if (inView) {
          if (!t.seen) t.seen = now;
          if (!t.claimed && now - t.seen > 1200) finish(t);
        }
      }
      if (!remaining) {
        agents.forEach((a) => { a.el.classList.add("gone"); a.frame.remove(); });
        raf = 0;
        return;
      }
      const open = targets.filter((t) => !t.built && !t.claimed && t.r.top < vh * 0.9 && t.r.bottom > 0).sort((a, b) => a.r.top - b.r.top);
      for (const a of agents) {
        if (a.state === "idle" && open.length) {
          const t = open.shift()!;
          t.claimed = true; a.tgt = t; a.state = "go";
          a.tag.textContent = t.label;
          a.x = vw + 30; a.y = clampY(t.r.top);
          setReveal(t, 0, 0);
          t.el.classList.add("building");
          a.el.classList.remove("idle");
        }
        if (a.state === "idle") {
          a.x += (vw + 60 - a.x) * (1 - Math.exp(-dt * 4));
        } else {
          const t = a.tgt!, r = t.r;
          if (r.bottom <= 0) { finish(t); a.el.style.transform = `translate3d(${a.x}px,${a.y}px,0)`; continue; }
          if (a.state === "go") {
            const f = 1 - Math.exp(-dt * 11);
            a.x += (r.left - a.x) * f; a.y += (clampY(r.top) - a.y) * f;
            if (Math.hypot(r.left - a.x, clampY(r.top) - a.y) < 14) {
              a.state = "draw"; a.t0 = now; a.dur = Math.min(1300, Math.max(650, 450 + (r.width + r.height) * 0.5));
            }
          } else {
            const p = clamp01((now - a.t0) / a.dur);
            const bx = ease(p), by = ease(clamp01((p - 0.08) / 0.92));
            setReveal(t, bx, by);
            a.x = r.left + r.width * bx; a.y = clampY(r.top + r.height * by);
            if (p >= 1) finish(t);
          }
          if (a.tgt === t) {
            const bx = a.state === "draw" ? Number(t.el.style.getPropertyValue("--bx")) : 0;
            const by = a.state === "draw" ? Number(t.el.style.getPropertyValue("--by")) : 0;
            const s = a.frame.style;
            s.opacity = a.state === "draw" ? "1" : "0";
            s.transform = `translate3d(${r.left.toFixed(1)}px,${r.top.toFixed(1)}px,0)`;
            s.width = (r.width * bx).toFixed(1) + "px";
            s.height = (r.height * by).toFixed(1) + "px";
          }
        }
        a.el.style.transform = `translate3d(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px,0)`;
      }
      raf = requestAnimationFrame(loop);
    } catch {
      // never leave content hidden because of an effect bug
      showAll(); root.classList.remove("fx"); agents.forEach((a) => { a.el.remove(); a.frame.remove(); }); raf = 0;
    }
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    agents.forEach((a) => { a.el.remove(); a.frame.remove(); });
    targets.forEach((t) => { t.el.style.removeProperty("--bx"); t.el.style.removeProperty("--by"); });
    showAll();
    root.classList.remove("fx");
  };
}
