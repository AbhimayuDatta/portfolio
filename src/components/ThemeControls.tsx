import { useEffect, useRef, useState } from "react";
import { PALETTES, getPalette, setPalette, toggleMode, usePalette } from "../lib/palette";

/** Two small controls inside the nav pill: light/dark, and a dot that opens the accent picker. Keys [ and ] cycle accents. */
export default function ThemeControls() {
  const pal = usePalette();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "[" && e.key !== "]") return;
      const i = PALETTES.findIndex((p) => p.id === getPalette().id);
      setPalette(PALETTES[(i + (e.key === "]" ? 1 : -1) + PALETTES.length) % PALETTES.length].id);
    };
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, []);

  const light = pal.mode === "light";
  return (
    <div className="tc" ref={box}>
      <button type="button" className="tc-btn" onClick={toggleMode} aria-label={light ? "Switch to dark mode" : "Switch to light mode"} title={light ? "Dark mode" : "Light mode"}>
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          {light
            ? <path d="M16.5 11.8A7 7 0 0 1 8.2 3.5a7 7 0 1 0 8.3 8.3z" />
            : <><circle cx="10" cy="10" r="3.4" /><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" /></>}
        </svg>
      </button>
      <button type="button" className="tc-btn" aria-expanded={open} aria-haspopup="true" aria-label={`Accent colour: ${pal.name}`} title="Accent colour" onClick={() => setOpen(!open)}>
        <i className="tc-dot" style={{ background: pal.cu }} />
      </button>
      {open && (
        <div className="tc-pop" role="group" aria-label="Accent colour">
          {PALETTES.map((p) => {
            const s = p[pal.mode];
            return (
              <button key={p.id} type="button" className="tc-sw" aria-pressed={p.id === pal.id} aria-label={p.name} title={p.name} onClick={() => setPalette(p.id)}
                style={{ background: `linear-gradient(135deg, ${s.bg} 50%, ${s.cu} 50%)` }} />
            );
          })}
          <span className="tc-name">{pal.name}</span>
        </div>
      )}
    </div>
  );
}
