// @ts-nocheck
/* Ported from the original index.html with logic unchanged.
   The React components render the same element ids and classes these functions expect. */
const $ = (i) => document.getElementById(i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function initFrame() {
        /* Mother-frame */
        var fr = $("frame"),
          fm = $("fmsg");
        var parts = {
          waste: [
            '<polyline points="240,100 290,58 322,104"/><path d="M322 104q-20 24-44 8"/>',
            "Scoop arm. Collecting waste means picking up objects of every shape without crushing or missing them, so that is the first problem to solve.",
          ],
          sweep: [
            '<line x1="240" y1="128" x2="312" y2="128"/><path d="M250 128v24M262 128v24M274 128v24M286 128v24M298 128v24M310 128v24"/>',
            "Rotating brush. Sweeping means holding a straight line along an uneven kerb, so that is the first problem to solve.",
          ],
          load: [
            '<polyline points="240,100 290,64 322,98"/><path d="M322 98v28M346 98v28"/><rect x="318" y="130" width="32" height="24"/>',
            "Gripper arm. Moving factory loads means holding a load steady while the frame moves, so that is the first problem to solve.",
          ],
        };
        function drawFrame(key) {
          var s =
            '<g fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="60" y="100" width="180" height="50" rx="6"/>';
          s +=
            '<g><circle cx="92" cy="160" r="16"/><path class="wh" d="M92 146v28M78 160h28"/></g><g><circle cx="208" cy="160" r="16"/><path class="wh" d="M208 146v28M194 160h28"/></g>';
          s += key
            ? '<g class="att" stroke="var(--cu)">' + parts[key][0] + "</g>"
            : '<rect x="244" y="96" width="60" height="60" stroke="var(--mut)" stroke-dasharray="5 6"/>';
          s +=
            '</g><text x="150" y="130" text-anchor="middle" fill="var(--mut)" font-size="13">central frame</text>';
          fr.innerHTML = s;
        }
        drawFrame();
        [].forEach.call(
          document.querySelectorAll("input[name=job]"),
          function (r) {
            r.addEventListener("change", function () {
              drawFrame(r.value);
              fm.textContent = parts[r.value][1];
              fr.setAttribute(
                "aria-label",
                "Diagram of a wheeled frame with an attachment: " +
                  r.nextElementSibling.textContent.toLowerCase(),
              );
            });
          },
        );
}
