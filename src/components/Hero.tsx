import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { PARTICLES, calm, deviceTier, hasWebGL } from "../lib/env";

const ParticleHero = lazy(() => import("./ParticleHero"));

const TRACK = "M-20 175C120 175 140 70 290 70S440 175 590 175 740 70 890 70 1040 175 1220 175";

/** Static fallback (no WebGL): the original SVG track with its robot driving along it. */
function TrackSVG() {
  return (
    <svg className="track" viewBox="0 0 1200 230" preserveAspectRatio="none" aria-hidden="true">
      <path id="tp" d={TRACK} fill="none" style={{ stroke: "var(--rule)" }} strokeWidth="10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path className="tr" d={TRACK} pathLength="1" fill="none" style={{ stroke: "var(--cu)" }} strokeWidth="10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <g>
        <rect x="-17" y="-10" width="34" height="20" rx="5" style={{ fill: "var(--cu2)" }} />
        <circle cx="12" cy="-5" r="2.6" style={{ fill: "var(--bg)" }} />
        <circle cx="12" cy="5" r="2.6" style={{ fill: "var(--bg)" }} />
        {!calm && (
          <animateMotion dur="10s" repeatCount="indefinite" rotate="auto">
            <mpath href="#tp" />
          </animateMotion>
        )}
      </g>
    </svg>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const [gl] = useState(() => hasWebGL());
  const count = PARTICLES[deviceTier()];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <header className="hero" id="top" ref={ref}>
      <div className="hero-fx" aria-hidden="true">
        {gl ? (
          <Suspense fallback={<TrackSVG />}>
            <ParticleHero count={count} visible={visible} />
          </Suspense>
        ) : (
          <TrackSVG />
        )}
      </div>
      <div className="wrap hero-copy">
        <p className="kick">Abhimanyu Datta, B.Tech Robotics &amp; Automation student at Lovely Professional University (LPU), Phagwara</p>
        <h1 id="h1">I like it when my code makes something move.</h1>
        <p className="sub">
          So far that has meant two robots I built myself, a 2nd place at Jugaad Mela 5.0 (IIT Ropar), a RoboSoccer
          semi-final at PECFEST’26, and three software projects in Rust and Java. I’m looking for an internship or a
          project team.
        </p>
        <div className="ctas">
          <a className="btn" data-phys="magnet" data-mass="2.5" href="mailto:abhimanyudatta628@gmail.com?subject=Internship%20enquiry">
            Email me <span className="ar" aria-hidden="true">↗</span>
          </a>
          <a className="btn alt" href="/cv.pdf" download="Abhimanyu-Datta-CV.pdf">
            Download CV <span className="ar" aria-hidden="true">↓</span>
          </a>
          <a className="ghost" href="#maze">Read how the maze robot works</a>
        </div>
      </div>
      {gl && !calm && (
        <p className="hint">
          That robot is {count.toLocaleString("en-US")} particles. Move your cursor through it, or click it to knock it off the line and watch it find its way back.
        </p>
      )}
      <a className="cue" href="#robots" aria-label="Scroll down to the robots section"><span>Scroll</span><i /></a>
    </header>
  );
}
