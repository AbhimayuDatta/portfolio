// @ts-nocheck
/* Ported from the original index.html with logic unchanged.
   The React components render the same element ids and classes these functions expect. */
const $ = (i) => document.getElementById(i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = (c) => (c.indexOf("var(") === 0 ? getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() : c);
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function initMaze() {
        /* Maze demo: 11 maps (the original plus 10 generated ones). One is picked at random on load,
   and "Try another maze" picks a different one. Every map is a tree (no loops), so the
   right-hand rule is guaranteed to reach the finish. Start: bottom right. Finish: bottom left.
   The 10 extra maps come from fixed seeds, so they are the same every visit. */
        /*MAZE-START*/
        var NS = "http://www.w3.org/2000/svg",
          D = [
            [-1, 0],
            [0, 1],
            [1, 0],
            [0, -1],
          ],
          RUN1 = "var(--cu)",
          RUN2 = "var(--ok)";
        function rng(s) {
          return function () {
            s |= 0;
            s = (s + 0x6d2b79f5) | 0;
            var t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
        }
        function build(n, edges) {
          var open = {};
          edges.forEach(function (e) {
            var a = e[0] * n + e[1],
              b = e[2] * n + e[3];
            open[a + "-" + b] = 1;
            open[b + "-" + a] = 1;
          });
          return { n: n, edges: edges, open: open };
        }
        function can(M, r, c, d) {
          var n = M.n,
            nr = r + D[d][0],
            nc = c + D[d][1];
          return (
            nr >= 0 &&
            nr < n &&
            nc >= 0 &&
            nc < n &&
            !!M.open[r * n + c + "-" + (nr * n + nc)]
          );
        }
        function explore(M) {
          var n = M.n,
            r = n - 1,
            c = n - 1,
            h = 0,
            walk = [[r, c]],
            t = [1, 0, 3, 2];
          while (!(r == n - 1 && c == 0) && walk.length < 600) {
            for (var i = 0; i < 4; i++) {
              var d = (h + t[i]) % 4;
              if (can(M, r, c, d)) {
                h = d;
                r += D[d][0];
                c += D[d][1];
                walk.push([r, c]);
                break;
              }
            }
          }
          return walk;
        }
        function reduce(walk) {
          var st = [];
          walk.forEach(function (p) {
            var n = st.length;
            if (n > 1 && st[n - 2][0] == p[0] && st[n - 2][1] == p[1]) st.pop();
            else st.push(p);
          });
          return st;
        }
        function carve(n, seed) {
          var R = rng(seed),
            seen = {},
            E = [],
            a = [Math.floor(R() * n), Math.floor(R() * n)],
            st = [a];
          seen[a[0] * n + a[1]] = 1;
          while (st.length) {
            var c = st[st.length - 1],
              nb = [];
            for (var d = 0; d < 4; d++) {
              var r = c[0] + D[d][0],
                q = c[1] + D[d][1];
              if (r >= 0 && r < n && q >= 0 && q < n && !seen[r * n + q])
                nb.push([r, q]);
            }
            if (!nb.length) {
              st.pop();
              continue;
            }
            var x = nb[Math.floor(R() * nb.length)];
            seen[x[0] * n + x[1]] = 1;
            E.push([c[0], c[1], x[0], x[1]]);
            st.push(x);
          }
          return E;
        }
        var ORIGINAL = [
          [4, 4, 3, 4],
          [3, 4, 2, 4],
          [2, 4, 2, 3],
          [2, 3, 2, 2],
          [2, 2, 3, 2],
          [3, 2, 4, 2],
          [4, 2, 4, 1],
          [4, 1, 4, 0],
          [4, 2, 4, 3],
          [4, 3, 3, 3],
          [2, 2, 2, 1],
          [2, 1, 3, 1],
          [3, 1, 3, 0],
          [2, 1, 2, 0],
          [2, 1, 1, 1],
          [1, 1, 1, 2],
          [1, 2, 1, 3],
          [1, 3, 1, 4],
          [1, 2, 0, 2],
          [0, 2, 0, 1],
          [0, 1, 0, 0],
          [0, 0, 1, 0],
          [0, 2, 0, 3],
          [0, 3, 0, 4],
        ];
        var MAPS = [build(5, ORIGINAL)];
        /* grid sizes of the 10 generated maps. A map is kept only if it has a long route and plenty of dead ends. */
        [5, 6, 6, 7, 5, 6, 7, 7, 6, 5].forEach(function (n) {
          var s0 = MAPS.length * 977 + n,
            last = null,
            ok = false;
          for (var s = s0; s < s0 + 3000 && !ok; s++) {
            var M = build(n, carve(n, s)),
              w = explore(M),
              rt = reduce(w),
              end = w[w.length - 1];
            last = M;
            ok =
              end[0] == n - 1 &&
              end[1] == 0 &&
              rt.length - 1 >= 2 * n - 2 &&
              w.length - rt.length >= 2 * n;
            if (ok) MAPS.push(M);
          }
          if (!ok) MAPS.push(last);
        });
        /*MAZE-END*/

        var mz = $("mz"),
          panel = $("mzpanel"),
          b1 = $("b1"),
          b2 = $("b2"),
          b3 = $("b3"),
          msg = $("mzmsg"),
          info = $("mzinfo");
        var cur,
          walk,
          route,
          ran1 = false,
          idx = -1,
          raf2 = null,
          STEP = 170; /* STEP = ms per grid step; lower is faster */
        function el(n, a) {
          var e = document.createElementNS(NS, n);
          for (var x in a) e.setAttribute(x, a[x]);
          mz.appendChild(e);
          return e;
        }
        function px(v) {
          var s = 300 / cur.n;
          return v * s + s / 2;
        }
        function pts2(p) {
          return p
            .map(function (q) {
              return px(q[1]) + "," + px(q[0]);
            })
            .join(" ");
        }
        function path(pts, col, w) {
          return el("polyline", {
            points: pts2(pts),
            fill: "none",
            stroke: col,
            "stroke-width": w,
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
          });
        }
        function base() {
          var n = cur.n,
            s = 300 / n;
          mz.innerHTML = "";
          mz.setAttribute(
            "aria-label",
            "A " +
              n +
              " by " +
              n +
              " demo maze. Start at bottom right, finish at bottom left.",
          );
          cur.edges.forEach(function (e) {
            el("line", {
              x1: px(e[1]),
              y1: px(e[0]),
              x2: px(e[3]),
              y2: px(e[2]),
              stroke: "var(--rule)",
              "stroke-width": s * 0.27,
              "stroke-linecap": "round",
            });
          });
          el("circle", {
            cx: px(0),
            cy: px(n - 1),
            r: s * 0.3,
            class: "fin",
            fill: "none",
            stroke: RUN1,
            "stroke-width": 2,
          });
          el("circle", {
            cx: px(n - 1),
            cy: px(n - 1),
            r: s * 0.3,
            fill: "none",
            stroke: "var(--mut)",
            "stroke-width": 1.5,
            "stroke-dasharray": "3 3",
          });
          el("text", {
            x: px(n - 1),
            y: 311,
            "text-anchor": "middle",
            fill: "var(--mut)",
            "font-size": 12,
          }).textContent = "start";
          el("text", {
            x: px(0),
            y: 311,
            "text-anchor": "middle",
            fill: "var(--mut)",
            "font-size": 12,
          }).textContent = "finish";
        }
        function stop() {
          if (raf2) cancelAnimationFrame(raf2);
          raf2 = null;
          panel.classList.remove("run");
        }
        function burst(p, col) {
          /* small spark burst when the robot reaches the finish */
          var r = mz.getBoundingClientRect();
          window.dispatchEvent(new CustomEvent("fx:burst", { detail: { kind: "burst", x: r.left + (px(p[1]) * r.width) / 300, y: r.top + (px(p[0]) * r.height) / 316, color: cv(col), n: 320, spread: 300 } }));
          if (calm) return;
          var s = 300 / cur.n;
          for (var i = 0; i < 10; i++) {
            var a = (i / 10) * 6.283,
              c = el("circle", { cx: px(p[1]), cy: px(p[0]), r: 3, fill: col });
            if (!c.animate) {
              c.remove();
              continue;
            }
            c.animate(
              [
                { transform: "translate(0px,0px)", opacity: 1 },
                {
                  transform:
                    "translate(" +
                    Math.cos(a) * s * 0.9 +
                    "px," +
                    Math.sin(a) * s * 0.9 +
                    "px)",
                  opacity: 0,
                },
              ],
              { duration: 800, easing: "ease-out" },
            ).onfinish = (function (c) {
              return function () {
                c.remove();
              };
            })(c);
          }
        }
        function play(pts, col, wf, done) {
          stop();
          base();
          var s = 300 / cur.n;
          if (ran1 && col !== RUN1) path(walk, "var(--rule)", s * 0.13);
          var line = path([pts[0]], col, s * wf),
            bot = el("circle", {
              r: s * 0.15,
              fill: "var(--ink)",
              cx: px(pts[0][1]),
              cy: px(pts[0][0]),
            });
          if (calm) {
            line.setAttribute("points", pts2(pts));
            bot.setAttribute("cx", px(pts[pts.length - 1][1]));
            bot.setAttribute("cy", px(pts[pts.length - 1][0]));
            done();
            return;
          }
          panel.classList.add("run");
          var t0 = performance.now(),
            total = (pts.length - 1) * STEP;
          (function f(t) {
            var d = t - t0,
              k = Math.min(d / STEP, pts.length - 1),
              i = Math.floor(k),
              fr = k - i,
              a = pts[i],
              b = pts[Math.min(i + 1, pts.length - 1)],
              y = a[0] + (b[0] - a[0]) * fr,
              x = a[1] + (b[1] - a[1]) * fr;
            line.setAttribute(
              "points",
              pts2(pts.slice(0, i + 1)) + " " + px(x) + "," + px(y),
            );
            bot.setAttribute("cx", px(x));
            bot.setAttribute("cy", px(y));
            if (d < total) {
              raf2 = requestAnimationFrame(f);
            } else {
              stop();
              burst(pts[pts.length - 1], col);
              done();
            }
          })(t0);
        }
        function load(i) {
          stop();
          idx = i;
          cur = MAPS[i];
          walk = explore(cur);
          route = reduce(walk);
          ran1 = false;
          b1.setAttribute("aria-pressed", "false");
          b2.setAttribute("aria-pressed", "false");
          base();
          msg.textContent = "Start with run 1. The robot has no map yet.";
          info.textContent =
            "Maze " +
            (i + 1) +
            " of " +
            MAPS.length +
            " · " +
            cur.n +
            "×" +
            cur.n +
            " grid";
        }
        b1.addEventListener("click", function () {
          b1.setAttribute("aria-pressed", "true");
          b2.setAttribute("aria-pressed", "false");
          msg.textContent =
            "Run 1: exploring with the right-hand rule, recording every move.";
          ran1 = false;
          play(walk, RUN1, 0.1, function () {
            ran1 = true;
            var s = walk.length - 1,
              r = route.length - 1;
            msg.textContent =
              "Run 1 took " +
              s +
              " steps, " +
              (s - r) +
              " of them in dead ends or backtracking. The robot has now recorded the route.";
          });
        });
        b2.addEventListener("click", function () {
          if (!ran1) {
            msg.textContent =
              "Run 2 replays what run 1 recorded, so start with run 1.";
            return;
          }
          b2.setAttribute("aria-pressed", "true");
          b1.setAttribute("aria-pressed", "false");
          msg.textContent =
            "Run 2: replaying the recorded route without the dead ends.";
          play(route, RUN2, 0.1, function () {
            msg.textContent =
              "Run 2 took " +
              (route.length - 1) +
              " steps. This is an illustration on a demo maze, not a measured result from my robot.";
          });
        });
        b3.addEventListener("click", function () {
          var j;
          do {
            j = Math.floor(Math.random() * MAPS.length);
          } while (j === idx);
          load(j);
          msg.textContent =
            "New maze loaded (" +
            cur.n +
            " by " +
            cur.n +
            "). Start with run 1. The robot has no map yet.";
        });
        load(Math.floor(Math.random() * MAPS.length));

}
