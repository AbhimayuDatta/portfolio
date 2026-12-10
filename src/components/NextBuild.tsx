import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { calm, hasWebGL } from "../lib/env";
import { once } from "../lib/once";
import { initFrame } from "../legacy/frame";
import type { Job } from "./FrameScene";

const FrameScene = lazy(() => import("./FrameScene"));
const LABEL: Record<Job, string> = { none: "an empty attachment slot", waste: "collect waste", sweep: "sweep", load: "move factory loads" };

/**
 * The job picker and its explanation text are the original (legacy/frame.ts keeps #fmsg and the SVG diagram in sync).
 * With WebGL, a 3D frame sits on top and swaps attachments; without it the original SVG diagram is shown.
 */
export default function NextBuild() {
  const [job, setJob] = useState<Job>("none");
  const [gl] = useState(() => hasWebGL());
  const [visible, setVisible] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const progress = useRef(calm ? 1 : 0);

  useEffect(() => { once("frame", initFrame); }, []);

  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    // scroll builds the frame piece by piece; it is complete once the panel sits in the middle of the screen
    const onScroll = () => {
      if (calm) { progress.current = 1; return; }
      const r = el.getBoundingClientRect();
      progress.current = Math.max(0, Math.min(1, (innerHeight * 0.95 - r.top) / (innerHeight * 0.65)));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { io.disconnect(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, []);

  return (
    <section className="sec" id="next">
      <h2>The robot I want to build next</h2>
      <div className="body">
        <p className="lede">
          One central frame, with attachments you can swap by hand through a single mounting standard. I’ve seen people face discrimination for work like waste collection, sweeping and factory labour, and I’ve seen families pull children out of school because that work pays quickly. Robots can take that work on and create new kinds of jobs, so more kids stay in school.
        </p>
        <div className="w" ref={panel} data-build="Modular frame concept">
          <h3>Pick a job, see which attachment swaps in</h3>
          <p className="h">Design concept, not built yet.{gl && !calm ? " Click the attachment or the frame to knock it around." : ""}</p>
          <fieldset>
            <legend>Job</legend>
            {(["waste", "sweep", "load"] as const).map((k, i) => (
              <span className="chip" key={k}>
                <input type="radio" name="job" id={`j${i + 1}`} value={k} onChange={() => setJob(k)} />
                <label htmlFor={`j${i + 1}`}>{LABEL[k][0].toUpperCase() + LABEL[k].slice(1)}</label>
              </span>
            ))}
          </fieldset>
          {gl && (
            <div className="scene3d" role="img" aria-label={`3D model of a wheeled frame with ${LABEL[job]}`}>
              <Suspense fallback={<div className="scene-loading">Loading 3D model…</div>}>
                <FrameScene job={job} visible={visible} progress={progress} />
              </Suspense>
            </div>
          )}
          <svg className="v" id="frame" viewBox="0 0 360 190" role="img" aria-label="Diagram of a wheeled frame with an empty attachment slot on the right" style={{ display: gl ? "none" : undefined }} />
          <p className="msg" id="fmsg" aria-live="polite">Pick a job to see which attachment the frame would use.</p>
        </div>
      </div>
    </section>
  );
}
