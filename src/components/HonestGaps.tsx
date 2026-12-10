import PaperLayer from "./PaperLayer";

export default function HonestGaps() {
  return (
    <section className="sec" id="gaps">
      <h2>What I haven’t done yet</h2>
      <div className="body">
        <div className="sheet" data-build="What I haven’t done yet">
          <PaperLayer />
          <p>
            My coding is stronger than my hardware. Writing software and writing code that drives sensors and motors are different skills, and the second is where I’m still catching up. Building these two robots is how I’m closing that gap. I have no industry experience yet.
          </p>
        </div>
      </div>
    </section>
  );
}
