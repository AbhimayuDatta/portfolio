import { useEffect } from "react";
import Lenis from "lenis";
import { calm, coarse } from "../lib/env";

/** Smooth scrolling on desktop. Touch devices and reduced-motion users keep native scrolling. */
export function useSmoothScroll() {
  useEffect(() => {
    if (calm || coarse) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    document.documentElement.classList.add("lenis", "lenis-smooth");
    let raf = 0;
    const tick = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // in-page links glide to their section and still update the URL hash
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.getAttribute("href") === "#") return;
      const target = document.querySelector<HTMLElement>(a.getAttribute("href")!);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      history.replaceState(null, "", a.getAttribute("href")!);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      lenis.destroy();
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, []);
}

/** Soft amber light that trails the pointer. */
export function CursorGlow() {
  useEffect(() => {
    if (calm || coarse) return;
    const g = document.getElementById("glow")!;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
    const loop = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      g.style.transform = `translate3d(${x - 260}px,${y - 260}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      g.style.opacity = "1";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return <div className="glow" id="glow" aria-hidden="true" />;
}
