import { useEffect, useRef } from "react";
import { coarse } from "../lib/env";

const STOPS: [string, string][] = [
  ["top", "Start"], ["robots", "Robots"], ["maze", "Maze robot"], ["software", "Rust and Java"],
  ["skills", "Skills"], ["next", "Next build"], ["gaps", "Not yet"], ["faq", "Questions"], ["contact", "Contact"],
];

/**
 * Uses the side margins on wide screens.
 * Left: a line-follower track. The page scroll IS the robot driving down it; ticks mark each section and jump to it.
 * Right: a quiet readout of where you are (section name and percent), set vertically.
 * Hidden on narrow screens and touch devices, where there are no margins to spare.
 */
export default function SideRail() {
  const bot = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const ticks = useRef<(HTMLAnchorElement | null)[]>([]);
  const name = useRef<HTMLSpanElement>(null);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (coarse) return;
    let raf = 0, pos: number[] = [], active = -1;
    const measure = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      pos = STOPS.map(([id]) => {
        const el = document.getElementById(id);
        return el ? Math.min(1, Math.max(0, (el.getBoundingClientRect().top + scrollY - 90) / max)) : 0;
      });
      pos.forEach((p, i) => { const t = ticks.current[i]; if (t) t.style.top = (p * 100).toFixed(2) + "%"; });
      update();
    };
    const update = () => {
      raf = 0;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      if (bot.current) bot.current.style.top = (p * 100).toFixed(2) + "%";
      if (fill.current) fill.current.style.height = (p * 100).toFixed(2) + "%";
      let a = 0;
      pos.forEach((q, i) => { if (p >= q - 0.002) a = i; });
      if (a !== active) {
        active = a;
        ticks.current.forEach((t, i) => t && (i === a ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
        if (name.current) name.current.textContent = STOPS[a][1];
      }
      if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(2, "0") + "%";
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", measure);
    measure();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", measure); };
  }, []);

  if (coarse) return null;
  return (
    <>
      <aside className="rail rail-l" aria-label="Page progress">
        <div className="rail-line"><div className="rail-fill" ref={fill} /></div>
        {STOPS.map(([id, label], i) => (
          <a key={id} href={`#${id}`} className="rail-tick" ref={(el) => { ticks.current[i] = el; }} aria-label={label}><span>{label}</span></a>
        ))}
        <div className="rail-bot" ref={bot} aria-hidden="true"><i /><i /></div>
      </aside>
      <aside className="rail rail-r" aria-hidden="true">
        <span className="rail-name" ref={name}>Start</span>
        <span className="rail-pct" ref={pct}>00%</span>
      </aside>
    </>
  );
}
