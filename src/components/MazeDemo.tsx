import { useEffect } from "react";
import { once } from "../lib/once";
import { initSensors } from "../legacy/sensors";
import { initMaze } from "../legacy/maze";

/** Both demos keep their original element ids; the original logic (legacy/sensors.ts, legacy/maze.ts) drives them. */
export default function MazeDemo() {
  useEffect(() => {
    once("sens", initSensors);
    once("mz", initMaze);
  }, []);
  return (
    <section className="sec" id="maze">
      <h2>How the maze robot decides where to turn</h2>
      <div className="body">
        <p className="lede">
          The robot gets two runs. The first explores and records where it went. The second skips the dead ends. Both demos below are simplified so you can see the idea.
        </p>
        <div className="w" data-build="Sensor array demo">
          <h3>Move the line, see what the robot sees</h3>
          <p className="h">Fourteen sensors become one number. The robot steers to pull that number back to the centre.</p>
          <div className="sens" id="sens" aria-hidden="true" />
          <label htmlFor="pos" className="small">Line position</label>
          <input id="pos" type="range" min="0" max="13" step="0.05" defaultValue="6.5" />
          <div className="read" aria-live="polite">
            <div><span className="small">Weighted position</span><b id="wp">6.50</b></div>
            <div><span className="small">Error from centre</span><b id="er">0.00</b></div>
            <div><span className="small">Steering</span><b id="cm">straight</b></div>
            <button className="btn" id="sw" aria-pressed="false" style={{ margin: 0, marginLeft: "auto", padding: "10px 18px" }}>
              Sweep the line automatically
            </button>
          </div>
          <noscript>
            <p className="small">This demo needs JavaScript. In short: 14 sensors give one number, and the robot steers to bring that number back to the centre.</p>
          </noscript>
        </div>
        <div className="w" id="mzpanel" data-build="Maze run demo">
          <h3>Watch run 1 and run 2 on the same maze</h3>
          <p className="h">Start bottom right, finish bottom left. Run 1 follows the right-hand wall. Run 2 replays what run 1 recorded, with dead ends removed.</p>
          <div className="row">
            <button id="b1" aria-pressed="false">Run 1: explore</button>
            <button id="b2" aria-pressed="false">Run 2: shortest route</button>
            <button id="b3">Try another maze</button>
            <span className="small mzinfo" id="mzinfo" />
          </div>
          <svg className="v" id="mz" viewBox="0 0 300 316" role="img" aria-label="A 5 by 5 demo maze. Start at bottom right, finish at bottom left." />
          <p className="msg" id="mzmsg" aria-live="polite">Start with run 1. The robot has no map yet.</p>
          <noscript>
            <p className="small">This demo needs JavaScript. In short: run 1 explores and records junctions, and run 2 skips every dead end.</p>
          </noscript>
        </div>
      </div>
    </section>
  );
}
