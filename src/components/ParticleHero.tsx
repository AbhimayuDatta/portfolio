import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { calm, coarse } from "../lib/env";
import { getPalette, mixHex, rgb01, usePalette, type Palette } from "../lib/palette";

/**
 * The hero: one line follower and its track, drawn as ~150,000 GPU particles.
 *  - Every particle has a home. Your cursor leaves a heat trail on a small texture; the vertex shader reads that
 *    heat and blows each particle away from the pointer, then lets it fall back as the trail cools (disintegrate and reform).
 *  - The robot is a real little simulation on the CPU: it follows the track, and a click or a fast cursor knocks it
 *    sideways and spins it. A PD controller then pulls it back onto the line, like the real thing would.
 *  - Scrolling away scatters the field, so the hero dissolves into the next section.
 * Adaptive: particle count is set by device tier, and PerformanceMonitor trims the draw range if the frame rate drops.
 */
const AMP = 0.9, K = (Math.PI * 2) / 8, TRACK_W = 0.26;
const trackY = (x: number) => AMP * Math.cos(K * x);
const trackSlope = (x: number) => -AMP * K * Math.sin(K * x);

// [weight, x0, x1, y0, y1, z0, z1, colour slot]: a top-down line follower, built from boxes of particles
// colour slots (set from the palette): 0 track, 1 chassis, 2 board, 3 wheels, 4 sensor bar, 5 top stripe, 6 track highlight
const PARTS: [number, number, number, number, number, number, number, number][] = [
  [0.4, -0.8, 0.7, -0.42, 0.42, 0, 0.18, 1],
  [0.16, -0.5, 0.1, -0.3, 0.3, 0.18, 0.34, 2],
  [0.14, -0.35, 0.25, 0.42, 0.58, 0, 0.28, 3],
  [0.14, -0.35, 0.25, -0.58, -0.42, 0, 0.28, 3],
  [0.12, 0.7, 0.84, -0.5, 0.5, 0, 0.1, 4],
  [0.04, 0.1, 0.55, -0.12, 0.12, 0.18, 0.26, 5],
];
const slotColors = (p: Palette) => [p.cu, mixHex(p.ink, p.bg, 0.08), mixHex(p.ok, "#000000", 0.35), mixHex(p.mut, "#000000", 0.1), p.cu2, p.cu, p.cu2].map(rgb01);
const slotVecs = (p: Palette) => slotColors(p).map(([r, g, b]) => new THREE.Vector3(r, g, b));

function buildGeometry(n: number) {
  const pos = new Float32Array(n * 3), meta = new Float32Array(n * 4), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const robot = Math.random() < 0.27;
    const r1 = Math.random(), r2 = Math.random(), r3 = Math.random();
    meta[i * 4] = robot ? 1 : 0; meta[i * 4 + 1] = r1; meta[i * 4 + 2] = r2; meta[i * 4 + 3] = r3;
    if (!robot) {
      const x = (Math.random() - 0.5) * 22;
      const th = Math.atan(trackSlope(x)), w = (Math.random() - 0.5) * TRACK_W;
      pos[i * 3] = x - Math.sin(th) * w; pos[i * 3 + 1] = trackY(x) + Math.cos(th) * w; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.03;
      col[i * 3] = 0; col[i * 3 + 1] = r2; // slot 0, blend amount toward the highlight
    } else {
      let pick = Math.random(), p = PARTS[0];
      for (const part of PARTS) { if (pick < part[0]) { p = part; break; } pick -= part[0]; }
      pos[i * 3] = p[1] + (p[2] - p[1]) * r1;
      pos[i * 3 + 1] = p[3] + (p[4] - p[3]) * r2;
      pos[i * 3 + 2] = (p[5] + (p[6] - p[5]) * r3) * 1.4;
      col[i * 3] = p[7]; col[i * 3 + 1] = 0.85 + 0.3 * Math.random(); // slot, shade
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); // the home position of each particle
  g.setAttribute("aMeta", new THREE.BufferAttribute(meta, 4));
  g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  return g;
}

const VERT = /* glsl */ `
attribute vec4 aMeta; attribute vec3 aColor;
uniform sampler2D uHeat; uniform vec2 uWorld; uniform float uBaseY; uniform vec4 uRobot;
uniform vec2 uPointer; uniform vec2 uTilt; uniform float uTime, uSize, uScroll, uCalm;
uniform vec4 uText[3]; uniform vec3 uPal[7];
varying vec3 vColor; varying float vA;
void main(){
  vec3 p = position;
  if (aMeta.x > 0.5) {
    float c = cos(uRobot.z), s = sin(uRobot.z);
    p = vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z + uRobot.w) + vec3(uRobot.xy, 0.0);
  } else {
    p.y += uBaseY;
    p.z += 0.03 * sin(uTime*1.6 + p.x*2.0 + aMeta.y*6.283) * (1.0 - uCalm);
  }
  float heat = texture2D(uHeat, p.xy / uWorld + 0.5).r;
  heat = clamp((heat - 0.07) / 0.93, 0.0, 1.0);
  heat = clamp(heat + uScroll * 0.9, 0.0, 1.0);
  float h = smoothstep(aMeta.y * 0.35, 1.0, heat);
  vec2 away = p.xy - uPointer; away /= (length(away) + 0.001);
  vec3 dir = vec3(away * 0.7 + (aMeta.zw - 0.5) * 1.8, (aMeta.y - 0.5) * 2.2);
  p += dir * h * 2.6;
  p.xy += vec2(-away.y, away.x) * h * 0.6;
  p.xy += p.z * uTilt;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (0.75 + 0.6 * aMeta.y) * (1.0 + h * 0.4);
  vec3 pc;
  if (aMeta.x < 0.5) pc = mix(uPal[0], uPal[6], aColor.y * 0.6) * 0.9;
  else pc = min(uPal[int(aColor.x + 0.5)] * aColor.y, vec3(1.0));
  vColor = pc * (1.0 + h * 0.5);
  vA = 0.9 * (1.0 - 0.45 * h);
  // keep the copy readable: particles drifting behind a text block fade almost out
  float behind = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 t = uText[i];
    behind = max(behind, smoothstep(t.x - 0.25, t.x, p.x) * smoothstep(t.z + 0.25, t.z, p.x) * smoothstep(t.y - 0.25, t.y, p.y) * smoothstep(t.w + 0.25, t.w, p.y));
  }
  vA *= mix(1.0, 0.08, behind);
}`;
const FRAG = /* glsl */ `
varying vec3 vColor; varying float vA;
void main(){
  vec2 c = gl_PointCoord - 0.5; float d = dot(c, c);
  if (d > 0.25) discard;
  gl_FragColor = vec4(vColor, vA * smoothstep(0.25, 0.06, d));
}`;

function Scene({ count }: { count: number }) {
  const { size, camera, gl, invalidate } = useThree();
  const W = size.width < 760 ? 9 : 16;
  const H = (size.height / size.width) * W;
  const dims = useRef({ W, H });
  dims.current = { W, H };
  const [degraded, setDegraded] = useState(false);

  const geo = useMemo(() => buildGeometry(count), [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => { geo.setDrawRange(0, degraded ? Math.floor(count * 0.55) : count); }, [geo, degraded, count]);

  const heat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
    return { g, t };
  }, []);
  useEffect(() => () => heat.t.dispose(), [heat]);

  const u = useMemo(() => ({
    uHeat: { value: heat.t }, uWorld: { value: new THREE.Vector2(16, 9) }, uBaseY: { value: 0 },
    uRobot: { value: new THREE.Vector4() }, uPointer: { value: new THREE.Vector2(1e3, 1e3) }, uTilt: { value: new THREE.Vector2() },
    uTime: { value: 0 }, uSize: { value: 2 }, uScroll: { value: 0 }, uCalm: { value: calm ? 1 : 0 },
    uPal: { value: slotVecs(getPalette()) },
    uText: { value: [new THREE.Vector4(9, 9, 9, 9), new THREE.Vector4(9, 9, 9, 9), new THREE.Vector4(9, 9, 9, 9)] },
  }), [heat]);

  const pal = usePalette();
  useEffect(() => {
    slotVecs(pal).forEach((v, i) => u.uPal.value[i].copy(v));
    invalidate();
  }, [pal, u, invalidate]);

  useLayoutEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.zoom = size.width / W;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, W, invalidate]);

  const s = useRef({
    x: calm ? 2 : -3, v: 1.3, off: 0, offV: 0, spin: 0, spinV: 0,
    px: 1e3, py: 1e3, lx: 1e3, ly: 1e3, lt: 0, vx: 0, vy: 0, moved: false, inside: false,
    rx: 0, ry: 0, tiltX: 0, tiltY: 0, tgx: 0, tgy: 0, pop: false,
  });

  useEffect(() => {
    if (calm) return;
    const st = s.current;
    const toWorld = (cx: number, cy: number) => {
      const r = gl.domElement.getBoundingClientRect();
      const uu = (cx - r.left) / r.width, vv = (cy - r.top) / r.height;
      const { W: w, H: h } = dims.current;
      return { x: (uu - 0.5) * w, y: (0.5 - vv) * h, uu, vv, inside: uu >= 0 && uu <= 1 && vv >= 0 && vv <= 1 };
    };
    const move = (e: PointerEvent) => {
      const p = toWorld(e.clientX, e.clientY);
      st.inside = p.inside;
      if (!p.inside) return;
      const now = performance.now(), dt = Math.max(8, now - st.lt) / 1000;
      if (st.lx < 900) { st.vx = (p.x - st.lx) / dt; st.vy = (p.y - st.ly) / dt; }
      st.lx = st.px = p.x; st.ly = st.py = p.y; st.lt = now; st.moved = true;
      st.tgx = (p.uu - 0.5) * 0.7; st.tgy = (p.vv - 0.5) * -0.5;
    };
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("a,button,input,summary,label")) return;
      const p = toWorld(e.clientX, e.clientY);
      if (!p.inside) return;
      const d = Math.hypot(p.x - st.rx, p.y - st.ry);
      if (d > 1.4) return;
      const dir = p.x < st.rx ? 1 : -1; // pushed away from where you clicked
      st.v += dir * 7;
      st.offV += (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 1.5);
      st.spinV += (Math.random() - 0.5) * 9;
      st.pop = true;
    };
    const leave = () => { st.inside = false; st.px = st.py = 1e3; st.lx = st.ly = 1e3; };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", down); document.removeEventListener("pointerleave", leave); };
  }, [gl]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05), st = s.current, { W: w, H: h } = dims.current, g = heat.g;
    const baseY = -h / 2 + 1.7;
    u.uWorld.value.set(w, h); u.uBaseY.value = baseY; u.uTime.value = state.clock.elapsedTime;
    u.uSize.value = Math.max(1.4, Math.min(3.4, (size.width / w) * 0.017)) * gl.getPixelRatio();
    // world-space boxes of the headline, paragraph and buttons (read from the DOM)
    const cr = gl.domElement.getBoundingClientRect();
    ["#h1", ".hero .sub", ".hero .ctas"].forEach((sel, i) => {
      const el = document.querySelector(sel);
      if (!el || !cr.width) return;
      const r = el.getBoundingClientRect(), pad = 10;
      u.uText.value[i].set(
        ((r.left - pad - cr.left) / cr.width - 0.5) * w, (0.5 - (r.bottom + pad - cr.top) / cr.height) * h,
        ((r.right + pad - cr.left) / cr.width - 0.5) * w, (0.5 - (r.top - pad - cr.top) / cr.height) * h,
      );
    });
    u.uScroll.value = calm ? 0 : Math.min(1, Math.max(0, scrollY / (innerHeight * 0.9)));

    if (!calm) {
      st.v += (1.3 - st.v) * (1 - Math.exp(-dt * 1.1));
      st.x += st.v * dt;
      if (st.x > 11) st.x = -11; else if (st.x < -11) st.x = 11;
      st.offV += (-40 * st.off - 6 * st.offV) * dt; st.off += st.offV * dt; // PD pull back onto the line
      st.spinV += (-30 * st.spin - 5 * st.spinV) * dt; st.spin += st.spinV * dt;
    }
    const th = Math.atan(trackSlope(st.x));
    st.rx = st.x - Math.sin(th) * st.off; st.ry = trackY(st.x) + baseY + Math.cos(th) * st.off;
    u.uRobot.value.set(st.rx, st.ry, th + st.spin, Math.min(0.5, Math.abs(st.off) * 0.6));

    if (!calm) {
      // a fast cursor over the robot gives it a nudge
      if (st.moved && st.inside) {
        const sp = Math.hypot(st.vx, st.vy);
        if (sp > 2.5 && Math.hypot(st.px - st.rx, st.py - st.ry) < 1.0) {
          st.v += Math.max(-3, Math.min(3, st.vx * 0.05));
          st.offV += Math.max(-4, Math.min(4, (st.vx * -Math.sin(th) + st.vy * Math.cos(th)) * 0.3));
        }
      }
      // cool the heat trail, then stamp new heat where the cursor travelled
      g.globalCompositeOperation = "source-over";
      g.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt * 2)})`;
      g.fillRect(0, 0, 256, 256);
      const stamp = (wx: number, wy: number, R: number, a: number) => {
        g.save(); g.globalCompositeOperation = "lighter";
        g.translate((wx / w + 0.5) * 256, (0.5 - wy / h) * 256); g.scale((R / w) * 256, (R / h) * 256);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); g.restore();
      };
      if (st.moved && st.inside) {
        const sp = Math.hypot(st.vx, st.vy), a = Math.max(0.25, Math.min(0.9, sp / 9)) * 0.55;
        stamp(st.px, st.py, 1.0, a);
        st.moved = false;
      }
      if (st.pop) { stamp(st.rx, st.ry, 1.7, 1); st.pop = false; }
      heat.t.needsUpdate = true;
      st.vx *= 0.9; st.vy *= 0.9;
    }
    u.uPointer.value.set(st.px, st.py);
    st.tiltX += (st.tgx - st.tiltX) * (1 - Math.exp(-dt * 4));
    st.tiltY += (st.tgy - st.tiltY) * (1 - Math.exp(-dt * 4));
    u.uTilt.value.set(st.tiltX, st.tiltY);
  });

  return (
    <>
      <PerformanceMonitor onDecline={() => setDegraded(true)} />
      <points geometry={geo} frustumCulled={false}>
        <shaderMaterial vertexShader={VERT} fragmentShader={FRAG} uniforms={u} transparent depthWrite={false} depthTest={false} />
      </points>
    </>
  );
}

export default function ParticleHero({ count, visible }: { count: number; visible: boolean }) {
  // when scrolled away the canvas stops rendering entirely ("never"); reduced motion renders a single still frame ("demand")
  return (
    <Canvas
      orthographic
      dpr={coarse ? [1, 1.5] : [1, 1.75]}
      frameloop={calm ? "demand" : visible ? "always" : "never"}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 10], near: 0.1, far: 40, zoom: 60 }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Scene count={count} />
    </Canvas>
  );
}
