# Abhimanyu Datta: portfolio (Vite + React + TypeScript)

A robotics lab at night. Dark charcoal, amber accents, a blueprint grid and film grain.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # optional: strict TypeScript check
npm run build      # outputs dist/
npm run preview    # serve the production build
```
Node 18.18+ (Netlify config pins Node 20).

## Deploy: Netlify + Cloudflare
1. Push this folder to a GitHub repo.
2. Netlify: Add new site, Import from Git. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
3. Your domain is already on Cloudflare: in Netlify, Domain management, add `abhimanyudatta.xyz`.
4. In Cloudflare DNS point the domain to Netlify as Netlify instructs (a `CNAME` for `www` to your `*.netlify.app` site; apex via Netlify's load balancer `A` record or a flattened `CNAME`). Set those records to **DNS only** (grey cloud) while Netlify issues its HTTPS certificate. You can switch the proxy on afterwards; if you do, set Cloudflare SSL/TLS mode to **Full (strict)**.

## What lives where
| Path | What it is |
|---|---|
| `src/components/ParticleHero.tsx` | Hero: ~150k GPU particles forming a track and a line follower (React Three Fiber, custom shader). Cursor heat trail disintegrates and reforms them; click knocks the robot off the line, a PD controller pulls it back. |
| `src/fx/physics.ts` | **Object click momentum.** Every `[data-phys]` element is its own rigid body (own mass, spring, damping). Cursor shoves, clicks send shockwaves. |
| `src/fx/agents.ts` | **Agentic scroll.** A `[data-build="Card name"]` block is clipped away until a cursor flies to its corner and drags it open. The cursor's tag is that card name. Cursors exist only while building. Native scroll is untouched. |
| `src/components/SideRail.tsx` | Uses the wide-screen margins: a line-follower track on the left (scroll = the robot driving, ticks jump to sections), a section/percent readout on the right. |
| `src/components/ThemeControls.tsx` | Light/dark toggle and a small accent-colour dot in the nav. |
| `src/fx/Layers.tsx` | Particle bursts for meaningful moments: maze finish (`burst`), search results (`gather`). Fire your own with `window.dispatchEvent(new CustomEvent("fx:burst", {detail:{kind,x,y,color,n,spread}}))`. |
| `src/components/FrameScene.tsx` | Modular frame in R3F + drei. Scroll builds it; picking a job disintegrates the old attachment and springs in the new one; clicks kick it. |
| `src/components/Glass.tsx` | Liquid glass (SVG displacement refraction on Chromium, frosted fallback elsewhere). Used on the nav bar and the contact card only. |
| `src/components/PaperLayer.tsx` | Paper shader (WebGL2 fibres and grain, raking light follows the cursor). Used on "What I haven't done yet". |
| `src/legacy/*.ts` | The original demo logic, copied from the old `index.html` with no behaviour changes: sensors, maze, mother-frame, Rhat-Box, Rust-Search-Engine. The React components render the same element ids and classes. |
| `src/styles/legacy-demos.css` | The original demo styles, extracted unchanged. |

## Fallbacks
- **No JavaScript:** a static summary and contact links render from `index.html`; each demo has its original `<noscript>` note.
- **No WebGL:** the hero shows the original SVG track and robot; the frame shows the original SVG diagram.
- **Reduced motion:** no smooth scroll, physics, agents, glass animation or particle motion; the hero particles render as one still frame; bursts become a single soft outline fade; everything is built from the start.
- **Low-end or phone:** 12k to 40k particles instead of 150k, 2 agents instead of 5, smaller bursts; `PerformanceMonitor` trims the hero further if frames drop.
- **Non-Chromium browsers:** a dismissible notice (sessionStorage key `warnx`) says some effects may not work.

## Tuning
- Particle counts and agent counts: `src/lib/env.ts` (`PARTICLES`, `AGENTS`).
- Robot cruise speed, knock strength, PD gains: `src/components/ParticleHero.tsx` (`useFrame`).
- Physics feel (push strength, radius, damping range): `src/fx/physics.ts`.
- Mark anything for the effects with `data-phys` (physics) or `data-build="label"` (agents).

## Colour: accent and mode
`src/lib/palette.ts` holds 8 accent families, each with a dark and a light set of colours (light sets checked for AA-level contrast). The nav has a sun/moon toggle and a small dot that opens the accent picker; `[` and `]` cycle accents. Until the visitor chooses, the mode follows the system setting. Choices are remembered (`theme`, `palette-test` in localStorage). To lock one accent, keep a single entry in `DEFS`.

## CV download
`public/cv.pdf` is served at `/cv.pdf` and linked from the nav, hero and contact card. Replace the file to update it.
