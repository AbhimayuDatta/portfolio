import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { calm, deviceTier } from "../lib/env";
import { getPalette, mixHex, usePalette, type Palette } from "../lib/palette";

export type Job = "none" | "waste" | "sweep" | "load";

/**
 * The modular "mother frame". Low-poly parts with CAD-style edges.
 *  - Scrolling builds it piece by piece: wheels, then body, then mounting rails, then the attachment slot.
 *  - Picking a job: the old attachment breaks into particles and the new one snaps into the slot on a spring.
 *  - Click momentum: clicking the attachment kicks its spring (it overshoots and settles); clicking the frame rocks it.
 * Renders only while visible. Reduced motion: still frame, instant swaps.
 */
const cols = (p: Palette) => ({
  accent: p.cu, ink: p.ink, body: mixHex(p.bg, p.ink, 0.14), deck: mixHex(p.bg, p.ink, 0.2), rail: mixHex(p.bg, p.ink, 0.28),
  wheel: mixHex(p.bg, p.ink, 0.07), brush: mixHex(p.bg, p.ink, 0.2), crate: mixHex(p.bg, p.mut, 0.55),
});
type Role = keyof ReturnType<typeof cols>;
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function Part({ p, r, a, c = "accent" }: { p: [number, number, number]; r?: [number, number, number]; a: [number, number, number]; c?: Role }) {
  const k = cols(usePalette());
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={a} />
      <meshStandardMaterial color={k[c]} flatShading roughness={0.6} metalness={0.15} />
      <Edges threshold={15} color={k.ink} />
    </mesh>
  );
}

function Scoop() {
  return (
    <group>
      <Part p={[0.3, 0.05, 0]} a={[0.6, 0.22, 0.34]} />
      <Part p={[0.85, 0.5, 0]} r={[0, 0, 0.75]} a={[1.1, 0.12, 0.14]} />
      <Part p={[1.3, 0.95, 0]} r={[0, 0, -0.35]} a={[0.55, 0.08, 0.8]} />
      <Part p={[1.3, 1.08, 0.4]} r={[0, 0, -0.35]} a={[0.5, 0.3, 0.06]} />
      <Part p={[1.3, 1.08, -0.4]} r={[0, 0, -0.35]} a={[0.5, 0.3, 0.06]} />
    </group>
  );
}

function Sweeper() {
  const k = cols(usePalette());
  const brush = useRef<THREE.Group>(null);
  useFrame((_, dt) => { if (brush.current && !calm) brush.current.rotation.y += dt * 7; });
  const bristles = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
  return (
    <group>
      <Part p={[0.3, 0.05, 0.55]} a={[0.6, 0.18, 0.12]} />
      <Part p={[0.3, 0.05, -0.55]} a={[0.6, 0.18, 0.12]} />
      <group position={[0.95, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <group ref={brush}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 1.1, 14]} />
            <meshStandardMaterial color={k.brush} flatShading />
            <Edges threshold={15} color={k.ink} />
          </mesh>
          {bristles.map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3]} rotation={[0, -a, 0]}>
              <boxGeometry args={[0.16, 1.05, 0.04]} />
              <meshStandardMaterial color={k.accent} flatShading />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function Gripper() {
  return (
    <group>
      <Part p={[0.25, 0.05, 0]} a={[0.5, 0.22, 0.4]} />
      <Part p={[0.7, 0.55, 0]} r={[0, 0, 0.9]} a={[1.0, 0.12, 0.14]} />
      <Part p={[1.12, 0.95, 0]} a={[0.16, 0.5, 0.7]} />
      <Part p={[1.4, 0.8, 0.34]} a={[0.4, 0.1, 0.08]} />
      <Part p={[1.4, 0.8, -0.34]} a={[0.4, 0.1, 0.08]} />
      <Part p={[1.5, 0.8, 0]} a={[0.34, 0.34, 0.5]} c="crate" />
    </group>
  );
}

const jobColor = (p: Palette, j: Job) => (j === "waste" ? p.cu : j === "sweep" ? p.cu2 : p.ink);

function Rig({ job, progress }: { job: Job; progress: MutableRefObject<number> }) {
  const { invalidate } = useThree();
  const pal = usePalette();
  const k = cols(pal);
  useEffect(() => { invalidate(); }, [pal, invalidate]);
  const [shown, setShown] = useState<Job>("none");
  const shownRef = useRef<Job>("none");
  shownRef.current = shown;

  const root = useRef<THREE.Group>(null);
  const wheels = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const rails = useRef<THREE.Group>(null);
  const att = useRef<THREE.Group>(null);
  const attWrap = useRef<THREE.Group>(null);
  const sp = useRef({ x: 0, xv: 0, rz: 0, rzv: 0, s: 1, sv: 0, phase: "idle" as "idle" | "out" | "in", t: 0, pending: "none" as Job, rock: 0, rockV: 0 });

  // particles for the disintegration of the old attachment
  const N = deviceTier() === "high" ? 1400 : 600;
  const P = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 3).fill(-100), col = new Float32Array(N * 3);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return { g, pos, col, vel: new Float32Array(N * 3), life: new Float32Array(N), max: new Float32Array(N), alive: 0 };
  }, [N]);
  useEffect(() => () => P.g.dispose(), [P]);

  const spawn = (job: Job) => {
    const pl = getPalette(), c = new THREE.Color(jobColor(pl, job)), ink = new THREE.Color(pl.ink);
    for (let i = 0; i < N; i++) {
      const x = 1.9 + Math.random() * 1.5, y = -0.1 + Math.random() * 1.2, z = (Math.random() - 0.5) * 0.9;
      P.pos.set([x, y, z], i * 3);
      const dx = x - 2.4, dy = y - 0.4, dz = z, l = Math.hypot(dx, dy, dz) || 1, sp2 = 1.2 + Math.random() * 2.6;
      P.vel.set([(dx / l) * sp2, (dy / l) * sp2 + 0.8, (dz / l) * sp2], i * 3);
      P.max[i] = P.life[i] = 0.5 + Math.random() * 0.6;
      const k = Math.random() < 0.7 ? c : ink;
      P.col.set([k.r, k.g, k.b], i * 3);
    }
    P.alive = 1;
    (P.g.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  };

  useEffect(() => {
    const cur = shownRef.current, s = sp.current;
    if (job === cur) return;
    if (calm) { setShown(job); invalidate(); return; }
    if (cur === "none") { setShown(job); s.phase = "in"; s.s = 0; s.x = 0.9; s.xv = 0; s.sv = 0; }
    else { spawn(cur); s.phase = "out"; s.t = 0; s.pending = job; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05), s = sp.current, p = progress.current, t = state.clock.elapsedTime;
    // scroll builds the frame
    wheels.current?.scale.setScalar(0.001 + ss(0, 0.35, p));
    body.current?.scale.setScalar(0.001 + ss(0.25, 0.65, p));
    rails.current?.scale.setScalar(0.001 + ss(0.55, 0.85, p));
    // idle sway and pointer parallax
    if (root.current) {
      const target = calm ? -0.55 : -0.55 + Math.sin(t * 0.3) * 0.12 + state.pointer.x * 0.25;
      root.current.rotation.y += (target - root.current.rotation.y) * (1 - Math.exp(-dt * 4));
      s.rockV += (-60 * s.rock - 5 * s.rockV) * dt; s.rock += s.rockV * dt;
      root.current.rotation.z = s.rock;
    }
    // attachment: shrink-out, then spring-in
    if (s.phase === "out") {
      s.t += dt; s.s = Math.max(0, 1 - s.t / 0.22);
      if (s.t >= 0.22) { setShown(s.pending); s.phase = "in"; s.s = 0; s.x = 0.9; s.xv = 0; s.sv = 0; }
    } else {
      s.xv += (-90 * s.x - 9 * s.xv) * dt; s.x += s.xv * dt;
      s.sv += (140 * (1 - s.s) - 10 * s.sv) * dt; s.s += s.sv * dt;
      s.rzv += (-80 * s.rz - 7 * s.rzv) * dt; s.rz += s.rzv * dt;
      if (s.phase === "in" && Math.abs(s.x) < 0.002 && Math.abs(s.s - 1) < 0.002 && Math.abs(s.xv) < 0.01) s.phase = "idle";
    }
    if (attWrap.current) {
      attWrap.current.position.x = s.x; attWrap.current.rotation.z = s.rz;
      attWrap.current.scale.setScalar(Math.max(0.001, s.s) * ss(0.8, 1, p));
    }
    // particles
    if (P.alive) {
      let live = 0;
      for (let i = 0; i < N; i++) {
        if (P.life[i] <= 0) continue;
        P.life[i] -= dt;
        if (P.life[i] <= 0) { P.pos[i * 3 + 1] = -100; continue; }
        live++;
        P.vel[i * 3 + 1] -= 3.5 * dt;
        for (let k = 0; k < 3; k++) P.pos[i * 3 + k] += P.vel[i * 3 + k] * dt;
      }
      (P.g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      if (!live) P.alive = 0;
    }
  });

  const hit = (e: ThreeEvent<PointerEvent>, kind: "att" | "frame") => {
    e.stopPropagation();
    const s = sp.current;
    if (kind === "att") { s.xv += 5.5; s.rzv += (Math.random() - 0.5) * 9; if (s.phase === "idle") s.phase = "in"; }
    else { s.rockV += (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random()); }
    invalidate();
  };
  const pointer = (on: boolean) => () => { document.body.style.cursor = on ? "pointer" : ""; };

  return (
    <group ref={root} position={[-0.6, 0, 0]}>
      <group ref={wheels}>
        {[[-1.0, 0.85], [1.0, 0.85], [-1.0, -0.85], [1.0, -0.85]].map(([x, z], i) => (
          <mesh key={i} position={[x, -0.25, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.3, 18]} />
            <meshStandardMaterial color={k.wheel} flatShading roughness={0.8} />
            <Edges threshold={20} color={k.ink} />
          </mesh>
        ))}
      </group>
      <group ref={body} onPointerDown={(e) => hit(e, "frame")}>
        <RoundedBox args={[3, 0.5, 1.5]} radius={0.08} smoothness={2} position={[0, 0.1, 0]}>
          <meshStandardMaterial color={k.body} flatShading roughness={0.7} metalness={0.2} />
          <Edges threshold={15} color={k.ink} />
        </RoundedBox>
        <Part p={[-0.3, 0.42, 0]} a={[1.4, 0.14, 1.1]} c="deck" />
      </group>
      <group ref={rails}>
        <Part p={[1.7, 0.15, 0.5]} a={[0.45, 0.12, 0.12]} c="rail" />
        <Part p={[1.7, 0.15, -0.5]} a={[0.45, 0.12, 0.12]} c="rail" />
        <Part p={[1.55, 0.15, 0]} a={[0.1, 0.4, 1.1]} c="rail" />
      </group>
      <group position={[1.75, 0.15, 0]} ref={att}>
        <group ref={attWrap} onPointerDown={(e) => hit(e, "att")} onPointerOver={pointer(true)} onPointerOut={pointer(false)}>
          {shown === "waste" && <Scoop />}
          {shown === "sweep" && <Sweeper />}
          {shown === "load" && <Gripper />}
        </group>
      </group>
      <points geometry={P.g} frustumCulled={false}>
        <pointsMaterial size={0.07} vertexColors transparent opacity={0.9} depthWrite={false} sizeAttenuation />
      </points>
    </group>
  );
}

export default function FrameScene({ job, visible, progress }: { job: Job; visible: boolean; progress: MutableRefObject<number> }) {
  const pal = usePalette();
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={calm ? "demand" : visible ? "always" : "never"}
      camera={{ position: [5.2, 3.0, 6.4], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0.6, 0.3, 0)}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 3]} intensity={1.7} />
      <pointLight position={[3, 1, 2]} intensity={8} color={pal.cu} distance={9} />
      <gridHelper key={pal.id} args={[14, 28, mixHex(pal.bg, pal.rule, 1), mixHex(pal.bg, pal.rule, 0.5)]} position={[0, -0.68, 0]} />
      <ContactShadows position={[0, -0.67, 0]} opacity={0.55} scale={10} blur={2.4} far={2} resolution={256} />
      <Rig job={job} progress={progress} />
    </Canvas>
  );
}
