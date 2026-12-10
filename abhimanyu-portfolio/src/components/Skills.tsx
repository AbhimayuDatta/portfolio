const GROUPS: { name: string; items: [string, string][] }[] = [
  { name: "Hardware", items: [
    ["TB6612FNG, N20 motors, encoders", "Both robots"],
    ["IR arrays, 74HC4067 multiplexer", "Line follower (8 sensors), maze solver (14 sensors)"],
  ] },
  { name: "Microcontrollers", items: [
    ["Arduino Nano, C", "Line follower"],
    ["Raspberry Pi Pico, MicroPython", "Maze solver"],
  ] },
  { name: "Software", items: [["Rust, Java", "Rhat-Box, Rust-Search-Engine, Simple-Banking"]] },
  { name: "Workflow", items: [["Git, Docker", "Version control and testing across machines"]] },
];

export default function Skills() {
  return (
    <section className="sec" id="skills">
      <h2>What I’ve actually used</h2>
      <div className="body">
        <div className="skillgrid" id="skl">
          {GROUPS.map((g) => (
            <div className="skillgroup" key={g.name} data-build={`${g.name} skills`}>
              <h3>{g.name}</h3>
              <dl>
                {g.items.map(([k, v]) => (
                  <div className="skill" key={k} data-phys="light" data-mass="1">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mut">I also use Claude, Copilot and ChatGPT for quick fixes and debugging.</p>
      </div>
    </section>
  );
}
