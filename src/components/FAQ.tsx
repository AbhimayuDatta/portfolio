const QA: [string, string][] = [
  ["Do you have work experience?", "No. This is my first year. What I have is two working robots, two competition results, and code on GitHub."],
  ["What do you write robot code in?", "C on the Arduino Nano and MicroPython on the Raspberry Pi Pico. For software projects I use Rust and Java."],
  ["Why robotics and not only software?", "I like programming because it makes things work, and robotics is where that work moves in the real world."],
  ["Where is your hardware weaker?", "Wiring, sensor noise and motor behaviour that doesn’t match the code. I’m learning it by building, and I want an internship where I work on real hardware."],
];

export default function FAQ() {
  return (
    <section className="sec" id="faq">
      <h2>Questions a recruiter might ask</h2>
      <div className="body" data-build="Questions">
        {QA.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
