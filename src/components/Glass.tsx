import { useEffect, useId, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { isChromium } from "../lib/env";

/**
 * Liquid glass surface.
 * Chromium: backdrop-filter runs through an SVG feDisplacementMap whose map is drawn for this exact box,
 * so the edges bend what is behind them like a thick lens.
 * Other browsers (or if anything fails): plain frosted glass.
 * The tint is dark and fairly opaque on purpose, so text on top never loses contrast.
 */
function displacementMap(w: number, h: number, bevel: number): string {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  const img = g.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = x, r = w - 1 - x, t = y, b = h - 1 - y;
      const e = Math.min(l, r, t, b);
      const s = Math.pow(Math.max(0, 1 - e / bevel), 2);
      let dx = 0, dy = 0;
      if (e === l) dx = 1; else if (e === r) dx = -1;
      if (e === t) dy = 1; else if (e === b) dy = -1;
      const i = (y * w + x) * 4;
      d[i] = 128 + dx * s * 127; d[i + 1] = 128 + dy * s * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

type Props = { as?: ElementType; className?: string; children: ReactNode; style?: CSSProperties; bevel?: number; scale?: number; [k: string]: unknown };

export default function Glass({ as: Tag = "div" as ElementType, className = "", children, bevel = 22, scale = 26, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const id = "lg" + useId().replace(/:/g, "");
  const [map, setMap] = useState<{ url: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isChromium()) return;
    let timer = 0;
    const build = () => {
      const { width, height } = el.getBoundingClientRect();
      const w = Math.round(width), h = Math.round(height);
      if (w < 40 || h < 20 || w * h > 900_000) return;
      try { setMap({ url: displacementMap(w, h, bevel), w, h }); } catch { setMap(null); }
    };
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = window.setTimeout(build, 180); });
    ro.observe(el);
    build();
    return () => { ro.disconnect(); clearTimeout(timer); };
  }, [bevel]);

  return (
    <Tag ref={ref} className={`glass ${className}`} data-lg={map ? "" : undefined} style={{ "--lg": map ? `url(#${id})` : "none" } as CSSProperties} {...rest}>
      {map && (
        <svg className="glass-defs" width="0" height="0" aria-hidden="true" focusable="false">
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="m" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={scale} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      {children}
    </Tag>
  );
}
