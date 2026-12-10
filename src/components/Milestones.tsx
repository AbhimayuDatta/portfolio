const TOOLS = ["Arduino Nano", "Raspberry Pi Pico", "TB6612FNG", "N20 motors", "74HC4067", "IR sensor arrays", "MicroPython", "C", "Rust", "Java"];

/** The two competition results, kept as plain facts. */
export function Achievements() {
  return (
    <div className="wrap">
      <div className="proof">
        <div data-phys data-build="2nd at Jugaad Mela">
          <big>2nd</big>
          <p>
            <b>1st runner up, Jugaad Mela 5.0</b>
            <span>IIT Ropar, 3 November 2026. AI, IoT &amp; Emerging Technology, with RoboGarage Labs.</span>
          </p>
        </div>
        <div data-phys data-build="PECFEST semi-final">
          <big>Semis</big>
          <p>
            <b>Semi-finalist, PECFEST’26</b>
            <span>RoboSoccer competition.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Marquee() {
  const row = TOOLS.map((t) => (
    <span key={t}>{t}<i>●</i></span>
  ));
  return (
    <div className="marq" aria-hidden="true">
      <div>{row}{row}</div>
    </div>
  );
}

export function Robots() {
  return (
    <section className="sec" id="robots">
      <h2>The robots I’ve finished so far</h2>
      <div className="body">
        <p className="lede">Two robots, each one teaching me something the first one couldn’t. Neither is the end of the road. They are the first two things I got working.</p>
        <div className="builds">
          <article className="build" data-phys data-build="Line follower">
            <h3>The first one: a line follower</h3>
            <p>It follows a line using an array of IR sensors and corrects its steering as it drifts.</p>
            <dl>
              <dt>Sensors</dt><dd>8 IR sensors</dd>
              <dt>Controller</dt><dd>Arduino Nano</dd>
              <dt>Motors</dt><dd>N20 motors with encoders, driven by a TB6612FNG</dd>
              <dt>Code</dt><dd>C</dd>
            </dl>
          </article>
          <article className="build" data-phys data-build="Maze solver">
            <h3>The second one: a maze solver</h3>
            <p>It explores an unknown maze, records it, then replays the best route.</p>
            <dl>
              <dt>Sensors</dt><dd>14 IR sensors read through one 74HC4067 multiplexer</dd>
              <dt>Controller</dt><dd>Raspberry Pi Pico</dd>
              <dt>Motors</dt><dd>Geared motors with encoders, driven by a TB6612FNG</dd>
              <dt>Code</dt><dd>MicroPython</dd>
            </dl>
          </article>
        </div>
      </div>
    </section>
  );
}
