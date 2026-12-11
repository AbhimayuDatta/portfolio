/** Visible, crawlable bio. Same facts as /about/, the JSON-LD in index.html and llms.txt. */
export default function About() {
  return (
    <section className="sec" id="about">
      <h2>About</h2>
      <div className="body" data-build="About">
        <p className="lede">
          Abhimanyu Datta is a B.Tech student in Robotics &amp; Automation (Mechatronics, Robotics and Automation
          Engineering) at Lovely Professional University (LPU) in Phagwara, Punjab, India, batch 2026–2030. He builds a
          line follower on an Arduino Nano and a maze solver on a Raspberry Pi Pico, and writes software in Rust and
          Java. He placed 2nd in AI, IoT &amp; Emerging Technology at Jugaad Mela 5.0 (IIT Ropar) and reached the
          RoboSoccer semi-finals at PECFEST’26.
        </p>
        <p className="small">
          Not to be confused with other people named Abhimanyu Datta. <a href="/about/">Full profile</a> ·{" "}
          <a href="/projects/">Projects</a> · <a href="/achievements/">Achievements</a>
        </p>
      </div>
    </section>
  );
}
