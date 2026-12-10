// @ts-nocheck
/* Ported from the original index.html with logic unchanged.
   The React components render the same element ids and classes these functions expect. */
const $ = (i) => document.getElementById(i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function initSensors() {
        /* Sensor array */
        var sens = $("sens"),
          bars = [],
          pos = $("pos"),
          sw = $("sw"),
          raf = null;
        for (var i = 0; i < 14; i++) {
          var b = document.createElement("i");
          sens.appendChild(b);
          bars.push(b);
        }
        function upd() {
          var p = parseFloat(pos.value),
            sv = 0,
            sw2 = 0;
          bars.forEach(function (b, i) {
            var v = Math.max(0, 1 - Math.abs(i - p) / 1.6);
            sv += v;
            sw2 += v * i;
            b.style.transform = "scaleY(" + Math.max(0.04, v) + ")";
            b.className = v > 0.5 ? "on" : "";
          });
          var w = sv ? sw2 / sv : 6.5,
            er = w - 6.5;
          $("wp").textContent = w.toFixed(2);
          $("er").textContent = er.toFixed(2);
          $("cm").textContent =
            Math.abs(er) < 0.3
              ? "straight"
              : er < 0
                ? "steer left"
                : "steer right";
        }
        pos.addEventListener("input", upd);
        upd();
        sw.addEventListener("click", function () {
          var on = sw.getAttribute("aria-pressed") !== "true";
          sw.setAttribute("aria-pressed", on);
          sw.textContent = on
            ? "Stop sweeping"
            : "Sweep the line automatically";
          cancelAnimationFrame(raf);
          if (!on) return;
          var t0 = performance.now();
          (function f(t) {
            pos.value = 6.5 + 6 * Math.sin((t - t0) / 900);
            upd();
            raf = requestAnimationFrame(f);
          })(t0);
        });

}
