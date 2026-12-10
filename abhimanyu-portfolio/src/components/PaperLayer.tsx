import { useEffect, useRef } from "react";
import { calm, coarse } from "../lib/env";
import { getPalette, mixHex, rgb01, subscribe } from "../lib/palette";

/**
 * Paper shader: fibres and grain as a height field, lit by a raking light that follows your cursor.
 * Written as a tiny WebGL2 fragment shader (no extra dependency). It renders only when it changes:
 * once on load, on resize, and while the pointer moves over it. Reduced motion or no WebGL2 gets the CSS paper fallback.
 */
const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uLight; uniform vec3 uBase; uniform float uMax; out vec4 o;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
float height(vec2 uv){
  vec2 p = uv*uRes/90.;
  float base = fbm(p*2.);
  float f1 = vn(vec2(p.x*40., p.y*1.5));
  float f2 = vn(vec2(p.x*1.2+p.y*.6, p.y*38.));
  return base*.55 + f1*.25 + f2*.2;
}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes; float e = 1.5/uRes.y;
  float h = height(uv), hx = height(uv+vec2(e,0.)), hy = height(uv+vec2(0.,e));
  vec3 n = normalize(vec3((h-hx)*9., (h-hy)*9., 1.));
  vec3 L = normalize(vec3(uLight-uv, .55));
  float d = clamp(dot(n,L),0.,1.);
  vec3 col = uBase*(.8+.55*d) + uBase*.28*h;
  o = vec4(clamp(col, 0., uMax), 1.);
}`;
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

export default function PaperLayer() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    if (calm) return;
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return;
    const compile = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return; // CSS fallback stays visible
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes"), uLight = gl.getUniformLocation(prog, "uLight"), uBase = gl.getUniformLocation(prog, "uBase"), uMax = gl.getUniformLocation(prog, "uMax");
    let limit = 90; // 0 to 255: anything brighter than the base colour could be means a broken GPU path
    const light = { x: 0.25, y: 0.75 };
    let raf = 0;
    const draw = () => {
      raf = 0;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform2f(uLight, light.x, light.y);
      const pl = getPalette(), b = rgb01(mixHex(pl.bg, pl.ink, 0.07));
      gl.uniform3f(uBase, b[0], b[1], b[2]);
      const mx = Math.min(1, Math.max(b[0], b[1], b[2]) * 1.45 + 0.04);
      gl.uniform1f(uMax, mx);
      limit = mx * 255 + 25;
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.25);
      cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      draw();
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      light.x = (e.clientX - r.left) / r.width; light.y = 1 - (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    size();
    // safety: if this GPU renders anything bright, drop the shader and keep the plain dark sheet
    const px = new Uint8Array(4);
    gl.readPixels(cv.width >> 1, cv.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (px[0] > limit || px[1] > limit || px[2] > limit) { ro.disconnect(); return; }
    cv.classList.add("on");
    if (!coarse) addEventListener("pointermove", move, { passive: true });
    const unsub = subscribe(() => { if (!raf) raf = requestAnimationFrame(draw); });
    return () => { unsub(); ro.disconnect(); removeEventListener("pointermove", move); cancelAnimationFrame(raf); gl.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);
  return <canvas className="paper" ref={ref} aria-hidden="true" />;
}
