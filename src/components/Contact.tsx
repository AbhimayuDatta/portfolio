import Glass from "./Glass";

export default function Contact() {
  return (
    <section className="sec" id="contact">
      <h2>Contact</h2>
      <div className="body">
        <Glass as="div" className="contactcard" bevel={26} scale={30} data-build="Contact card">
          <p id="cbig">I’m looking for an internship or a project team where I can build more robots.</p>
          <a className="btn" data-phys="magnet" data-mass="2.5" href="mailto:abhimanyudatta628@gmail.com?subject=Internship%20enquiry">
            Email me <span className="ar" aria-hidden="true">↗</span>
          </a>
          <p className="links">
            <a href="/cv.pdf" download="Abhimanyu-Datta-CV.pdf">Download CV (PDF)</a>
            <a href="https://linkedin.com/in/abhimanyudatta">LinkedIn</a>
            <a href="https://github.com/AbhimayuDatta">GitHub</a>
            <a href="tel:+919434474049">+91 94344 74049</a>
          </p>
        </Glass>
      </div>
    </section>
  );
}
