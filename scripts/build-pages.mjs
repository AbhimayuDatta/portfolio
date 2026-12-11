// Runs after `vite build`. Writes real, crawlable HTML for /about, /projects, /achievements and a 404 page into dist/.
import { mkdirSync, writeFileSync } from "node:fs";

const SITE = "https://abhimanyudatta.xyz";
const MODIFIED = "2026-12-11";
const DESCRIPTOR = "Abhimanyu Datta, B.Tech Robotics & Automation student at Lovely Professional University (LPU), Phagwara";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const person = {
  "@type": "Person",
  "@id": `${SITE}/#person`,
  name: "Abhimanyu Datta",
  alternateName: ["AbhimayuDatta"],
  url: `${SITE}/`,
  description: "Abhimanyu Datta is a B.Tech Robotics & Automation student at Lovely Professional University, Phagwara, Punjab, India, who builds line-following and maze-solving robots.",
  jobTitle: "B.Tech Robotics & Automation student",
  affiliation: {
    "@type": "CollegeOrUniversity", name: "Lovely Professional University", url: "https://www.lpu.in/",
    address: { "@type": "PostalAddress", addressLocality: "Phagwara", addressRegion: "Punjab", addressCountry: "IN" },
  },
  address: { "@type": "PostalAddress", addressLocality: "Phagwara", addressRegion: "Punjab", addressCountry: "IN" },
  knowsAbout: ["Robotics", "Line-following robots", "Maze-solving robots", "Arduino", "Raspberry Pi Pico", "Embedded systems", "Rust", "Java"],
  award: ["2nd place (1st runner up), AI, IoT & Emerging Technology, Jugaad Mela 5.0 (IIT Ropar)", "Semi-finalist, RoboSoccer, PECFEST'26"],
  sameAs: ["https://www.linkedin.com/in/abhimanyudatta", "https://github.com/AbhimayuDatta"],
};

const pages = [
  {
    path: "about", title: "About Abhimanyu Datta — Robotics & Automation, LPU", h1: "About Abhimanyu Datta",
    desc: "Abhimanyu Datta is a B.Tech Robotics & Automation student at Lovely Professional University (LPU), Phagwara, Punjab, India, batch 2026–2030.",
    ld: [
      { "@type": "ProfilePage", "@id": `${SITE}/about/#profilepage`, url: `${SITE}/about/`, name: "About Abhimanyu Datta", isPartOf: { "@id": `${SITE}/#website` }, mainEntity: { "@id": `${SITE}/#person` }, dateModified: MODIFIED },
      person,
    ],
    body: `
<p class="lead">${esc(DESCRIPTOR)}, batch 2026–2030.</p>
<p>Abhimanyu Datta is a B.Tech student in Robotics &amp; Automation (Mechatronics, Robotics and Automation Engineering) at Lovely Professional University (LPU) in Phagwara, Punjab, India. He has built two robots: a line follower on an Arduino Nano and a maze solver on a Raspberry Pi Pico. He placed 2nd in AI, IoT &amp; Emerging Technology at Jugaad Mela 5.0 (IIT Ropar) and reached the RoboSoccer semi-finals at PECFEST’26. He also writes software in Rust and Java. He is looking for an internship or a project team in robotics and embedded systems.</p>
<h2>Facts</h2>
<dl>
<dt>Name</dt><dd>Abhimanyu Datta</dd>
<dt>Program</dt><dd>B.Tech, Robotics &amp; Automation (Mechatronics, Robotics and Automation Engineering)</dd>
<dt>University</dt><dd>Lovely Professional University (LPU), Phagwara, Punjab, India</dd>
<dt>Batch</dt><dd>2026–2030</dd>
<dt>Robots</dt><dd><a href="/projects/">Line follower (Arduino Nano), maze solver (Raspberry Pi Pico)</a></dd>
<dt>Results</dt><dd><a href="/achievements/">2nd at Jugaad Mela 5.0 (IIT Ropar); RoboSoccer semi-finalist at PECFEST’26</a></dd>
<dt>Languages</dt><dd>C, MicroPython, Rust, Java</dd>
</dl>
<h2>Elsewhere</h2>
<p><a href="https://github.com/AbhimayuDatta">GitHub</a> · <a href="https://www.linkedin.com/in/abhimanyudatta">LinkedIn</a> · <a href="/cv.pdf">CV (PDF)</a></p>
<h2>Not to be confused with</h2>
<p>Other people who share the name Abhimanyu Datta, including a career-services director at O.P. Jindal Global University, a social work academic, and a Mumbai-based revenue director. This site is about the robotics student at LPU.</p>`,
  },
  {
    path: "projects", title: "Projects — Abhimanyu Datta, Robotics & Automation, LPU", h1: "Projects by Abhimanyu Datta",
    desc: "Robots and software built by Abhimanyu Datta (LPU): a line follower on Arduino Nano, a maze solver on Raspberry Pi Pico, and Rust and Java projects.",
    ld: [{ "@type": "CollectionPage", "@id": `${SITE}/projects/#page`, url: `${SITE}/projects/`, name: "Projects by Abhimanyu Datta", isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#person` }, dateModified: MODIFIED }],
    body: `
<p class="lead">${esc(DESCRIPTOR)}. Two robots and three software projects so far.</p>
<h2>Robots</h2>
<h3>Line follower</h3>
<p>Follows a line using an array of IR sensors and corrects its steering as it drifts.</p>
<dl><dt>Sensors</dt><dd>8 IR sensors</dd><dt>Controller</dt><dd>Arduino Nano</dd><dt>Motors</dt><dd>N20 motors with encoders, driven by a TB6612FNG</dd><dt>Code</dt><dd>C</dd></dl>
<h3>Maze solver</h3>
<p>Explores an unknown maze, records it, then replays the best route. <a href="/#maze">See how it decides where to turn</a>.</p>
<dl><dt>Sensors</dt><dd>14 IR sensors read through one 74HC4067 multiplexer</dd><dt>Controller</dt><dd>Raspberry Pi Pico</dd><dt>Motors</dt><dd>Geared motors with encoders, driven by a TB6612FNG</dd><dt>Code</dt><dd>MicroPython</dd></dl>
<h2>Software</h2>
<ul>
<li><a href="https://github.com/AbhimayuDatta/Rhat-Box">Rhat-Box</a> (Rust): an async TCP chat server that handles many clients at once with ownership-safe message passing.</li>
<li><a href="https://github.com/AbhimayuDatta/Rust-search-engine">Rust-Search-Engine</a> (Rust): crawls web pages, builds a full-text index with tantivy, and serves search through an axum web server.</li>
<li><a href="https://github.com/AbhimayuDatta/Simple-Banking">Simple-Banking</a> (Java): a console banking system with accounts, deposits, withdrawals and basic saved data.</li>
</ul>
<p><a href="/#robots">Interactive demos on the homepage</a></p>`,
  },
  {
    path: "achievements", title: "Achievements — Abhimanyu Datta, Robotics & Automation, LPU", h1: "Achievements of Abhimanyu Datta",
    desc: "Abhimanyu Datta (LPU): 2nd in AI, IoT & Emerging Technology at Jugaad Mela 5.0, IIT Ropar, and RoboSoccer semi-finalist at PECFEST'26.",
    ld: [{ "@type": "CollectionPage", "@id": `${SITE}/achievements/#page`, url: `${SITE}/achievements/`, name: "Achievements of Abhimanyu Datta", isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#person` }, dateModified: MODIFIED }],
    body: `
<p class="lead">${esc(DESCRIPTOR)}.</p>
<h2>2nd place (1st runner up), Jugaad Mela 5.0</h2>
<p>AI, IoT &amp; Emerging Technology category, at IIT Ropar, 3 November 2026, with RoboGarage Labs.</p>
<h2>Semi-finalist, PECFEST’26</h2>
<p>RoboSoccer competition.</p>
<p><a href="/about/">About Abhimanyu Datta</a> · <a href="/projects/">Projects</a></p>`,
  },
];

const css = `:root{--bg:#121310;--ink:#ece9df;--mut:#a39f91;--rule:#34332b;--cu:#e0914f}
@media(prefers-color-scheme:light){:root{--bg:#f6f2e8;--ink:#1d1c17;--mut:#5b574b;--rule:#d8d2c0;--cu:#a8561a}}
*{box-sizing:border-box}html{background:var(--bg)}
body{margin:0;color:var(--ink);font:400 17px/1.65 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
.w{width:min(720px,100% - 40px);margin:0 auto;padding:28px 0 64px}
nav{display:flex;flex-wrap:wrap;gap:6px 20px;padding-bottom:18px;border-bottom:1px solid var(--rule);font-size:15px}
nav a:first-child{font-weight:600}
a{color:var(--cu);text-underline-offset:3px}
h1{font:800 clamp(30px,6vw,44px)/1.1 "Bricolage Grotesque",system-ui,sans-serif;margin:40px 0 12px}
h2{font-size:22px;margin:36px 0 8px}h3{font-size:18px;margin:24px 0 4px}
.lead{color:var(--mut);font-size:18px}
dl{display:grid;grid-template-columns:max-content 1fr;gap:6px 20px;margin:12px 0}dt{color:var(--mut)}dd{margin:0}
@media(max-width:520px){dl{grid-template-columns:1fr}dd{margin-bottom:8px}}
footer{margin-top:48px;padding-top:18px;border-top:1px solid var(--rule);color:var(--mut);font-size:15px}`;

const nav = `<nav aria-label="Site"><a href="/">Abhimanyu Datta</a><a href="/about/">About</a><a href="/projects/">Projects</a><a href="/achievements/">Achievements</a><a href="/cv.pdf">CV</a></nav>`;
const foot = `<footer>${esc(DESCRIPTOR)}. <a href="https://github.com/AbhimayuDatta">GitHub</a> · <a href="https://www.linkedin.com/in/abhimanyudatta">LinkedIn</a></footer>`;

function html(p) {
  const url = `${SITE}/${p.path}/`;
  const graph = JSON.stringify({ "@context": "https://schema.org", "@graph": p.ld });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="profile"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Abhimanyu Datta">
<meta name="twitter:card" content="summary">
<script type="application/ld+json">${graph}</script>
<style>${css}</style></head>
<body><div class="w">${nav}<main><h1>${esc(p.h1)}</h1>${p.body}</main>${foot}</div></body></html>`;
}

for (const p of pages) {
  mkdirSync(`dist/${p.path}`, { recursive: true });
  writeFileSync(`dist/${p.path}/index.html`, html(p));
}

writeFileSync("dist/404.html", `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Page not found — Abhimanyu Datta</title><style>${css}</style></head>
<body><div class="w">${nav}<main><h1>Page not found</h1><p>That page doesn’t exist. Try the <a href="/">homepage</a>, <a href="/about/">About</a> or <a href="/projects/">Projects</a>.</p></main></div></body></html>`);

console.log("built:", pages.map((p) => p.path).join(", "), "+ 404");
