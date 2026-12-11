import BrowserWarning from "./components/BrowserWarning";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import { Achievements, Marquee, Robots } from "./components/Milestones";
import MazeDemo from "./components/MazeDemo";
import SoftwareProjects from "./components/SoftwareProjects";
import Skills from "./components/Skills";
import NextBuild from "./components/NextBuild";
import HonestGaps from "./components/HonestGaps";
import About from "./components/About";
import FAQ from "./components/FAQ";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import SideRail from "./components/SideRail";
import { BurstLayer, PageFx } from "./fx/Layers";
import { CursorGlow, useSmoothScroll } from "./fx/useScrollFx";

export default function App() {
  useSmoothScroll();
  return (
    <>
      <BrowserWarning />
      <CursorGlow />
      <Navbar />
      <Hero />
      <Achievements />
      <Marquee />
      <main className="wrap">
        <Robots />
        <MazeDemo />
        <SoftwareProjects />
        <Skills />
        <NextBuild />
        <HonestGaps />
        <About />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <SideRail />
      <BurstLayer />
      <PageFx />
    </>
  );
}
