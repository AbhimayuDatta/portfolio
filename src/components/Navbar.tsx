import { useEffect } from "react";
import Glass from "./Glass";
import ThemeControls from "./ThemeControls";

const LINKS: [string, string][] = [["robots", "Robots"], ["maze", "Maze robot"], ["next", "Next build"], ["faq", "Questions"], ["contact", "Contact"]];

export default function Navbar() {
  // mark the link of the section you are reading
  useEffect(() => {
    const links = new Map(LINKS.map(([id]) => [id, document.querySelector<HTMLAnchorElement>(`.nav nav a[href="#${id}"]`)!]));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        const a = links.get(e.target.id);
        if (!a) return;
        if (e.isIntersecting) { links.forEach((l) => l.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); }
      }),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    LINKS.forEach(([id]) => { const s = document.getElementById(id); if (s) io.observe(s); });
    return () => io.disconnect();
  }, []);
  return (
    <div className="navwrap">
      <Glass as="div" className="nav" bevel={18} scale={22}>
        <a className="brand" href="#top">Abhimanyu Datta</a>
        <nav aria-label="Sections">
          {LINKS.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <a className="nav-cv" href="/cv.pdf" download="Abhimanyu-Datta-CV.pdf">CV</a>
        <ThemeControls />
      </Glass>
    </div>
  );
}
