// @ts-nocheck
/* Ported from the original index.html with logic unchanged.
   The React components render the same element ids and classes these functions expect. */
const $ = (i) => document.getElementById(i);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const cv = (c) => (c.indexOf("var(") === 0 ? getComputedStyle(document.documentElement).getPropertyValue(c.slice(4, -1)).trim() : c);
function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function initSearch() {
        /* Rust-Search-Engine demo: a browser-only model of the repo's pipeline (crawl, index, rank).
   8 made-up pages are "crawled", split into words, added to an inverted index, and searched with BM25.
   Nothing leaves the browser. */
        (function () {
          var panel = $("rs");
          if (!panel) return;
          var PAGES = [
            [
              "rustbook.example/ownership",
              "Ownership in Rust",
              "Every value in Rust has one owner. When the owner goes out of scope the value is dropped. Borrowing lets code use a value without taking ownership.",
            ],
            [
              "rustbook.example/async",
              "Async Rust with Tokio",
              "Tokio runs async tasks on a small pool of threads. An async task can wait for a network read without blocking the thread.",
            ],
            [
              "crawler.example/scraper",
              "Scraping HTML pages",
              "A crawler downloads a page, parses the HTML, extracts the text and collects the links to visit next.",
            ],
            [
              "search.example/inverted-index",
              "The inverted index",
              "An inverted index maps every word to the pages that contain it, so a search looks up words instead of reading every page.",
            ],
            [
              "search.example/bm25",
              "Ranking with BM25",
              "BM25 ranks pages by how often a query word appears, how rare the word is across all pages, and how long the page is.",
            ],
            [
              "web.example/axum",
              "A web server with Axum",
              "Axum routes each web request to a handler function. A search handler reads the query and returns the ranked pages.",
            ],
            [
              "robots.example/line-following",
              "Line following robots",
              "A line following robot reads infrared sensors and steers its motors to stay on the line.",
            ],
            [
              "search.example/tokenizing",
              "Tokenizing text",
              "Tokenizing splits text into words and lowercases them, so Search and search become the same word in the index.",
            ],
          ];
          var logEl = $("rsidxl"),
            res = $("rsres"),
            st = $("rsstat"),
            inp = $("rsin"),
            go = $("rsgo"),
            ix = $("rsidx"),
            exb = $("rsex").querySelectorAll("button");
          var index = {},
            docs = [],
            avg = 1,
            ready = false,
            busy = false,
            lt = null,
            K1 = 1.2,
            B = 0.75;
          function tok(t) {
            return t.toLowerCase().match(/[a-z0-9]+/g) || [];
          }
          function n(x, w) {
            return x + " " + w + (x === 1 ? "" : "s");
          }
          function log(tag, text) {
            var d = document.createElement("div"),
              b = document.createElement("b");
            b.textContent = "[" + tag + "] ";
            d.appendChild(b);
            d.appendChild(document.createTextNode(text));
            logEl.appendChild(d);
            while (logEl.children.length > 60)
              logEl.removeChild(logEl.firstChild);
            logEl.scrollTop = logEl.scrollHeight;
          }
          function build() {
            index = {};
            docs = [];
            var tot = 0;
            PAGES.forEach(function (p, i) {
              var w = tok(p[1] + " " + p[2]),
                c = {};
              docs.push(w);
              tot += w.length;
              w.forEach(function (x) {
                c[x] = (c[x] || 0) + 1;
              });
              Object.keys(c).forEach(function (x) {
                (index[x] = index[x] || []).push([i, c[x]]);
              });
            });
            avg = tot / docs.length;
          }
          function search(q) {
            var terms = [],
              sc = {};
            tok(q).forEach(function (t) {
              if (terms.indexOf(t) < 0) terms.push(t);
            });
            terms.forEach(function (t) {
              var po = index[t] || [],
                idf = Math.log(
                  1 + (docs.length - po.length + 0.5) / (po.length + 0.5),
                );
              po.forEach(function (p) {
                var tf = p[1],
                  dl = docs[p[0]].length;
                sc[p[0]] =
                  (sc[p[0]] || 0) +
                  (idf * tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * dl) / avg));
              });
            });
            var list = Object.keys(sc)
              .map(function (i) {
                return { i: +i, s: sc[i] };
              })
              .sort(function (a, b) {
                return b.s - a.s;
              });
            return { terms: terms, list: list };
          }
          function show() {
            if (!ready) return;
            var r = search(inp.value);
            if (!r.terms.length) {
              res.innerHTML = "";
              st.textContent = "";
              return;
            }
            if (!r.list.length) {
              res.innerHTML =
                '<li><span class="small">No page contains “' +
                esc(r.terms.join(" ")) +
                "”.</span></li>";
              st.textContent = " · 0 pages";
              return;
            }
            var re = new RegExp("\\b(" + r.terms.join("|") + ")\\b", "gi");
            res.innerHTML = r.list
              .slice(0, 5)
              .map(function (x) {
                var p = PAGES[x.i];
                return (
                  '<li><span class="sc">' +
                  x.s.toFixed(2) +
                  "</span><b>" +
                  esc(p[1]) +
                  "</b><small>" +
                  esc(p[0]) +
                  "</small><p>" +
                  esc(p[2]).replace(re, '<mark class="m">$1</mark>') +
                  "</p></li>"
                );
              })
              .join("");
            st.textContent = " · " + n(r.list.length, "page") + ", best first";
          }
          function logQuery() {
            if (!ready) return;
            var r = search(inp.value);
            if (!r.terms.length) return;
            r.terms.forEach(function (t) {
              log(
                "lookup",
                "“" + t + "” is in " + n((index[t] || []).length, "page"),
              );
            });
            log("rank", n(r.list.length, "page") + " scored with BM25");
            if (r.list.length) {
              var q = res.getBoundingClientRect();
              window.dispatchEvent(new CustomEvent("fx:burst", { detail: { kind: "gather", x: q.left + q.width / 2, y: q.top + q.height / 2, color: cv("var(--cu2)"), n: 170, spread: Math.min(280, q.width * 0.6) } }));
            }
          }
          function setReady(on) {
            ready = on;
            inp.disabled = !on;
            [].forEach.call(exb, function (b) {
              b.disabled = !on;
            });
            inp.placeholder = on
              ? "Search the 8 pages, e.g. ownership"
              : "Crawl the pages first, then search";
          }
          go.addEventListener("click", function () {
            if (busy) return;
            busy = true;
            go.disabled = true;
            setReady(false);
            logEl.innerHTML = "";
            res.innerHTML = "";
            st.textContent = "";
            ix.textContent = "";
            inp.value = "";
            var steps = [],
              calmNow = calm;
            PAGES.forEach(function (p) {
              steps.push(function () {
                log("fetch", "https://" + p[0]);
              });
              steps.push(function () {
                log(
                  "parse",
                  n(tok(p[1] + " " + p[2]).length, "word") +
                    " extracted from the HTML",
                );
              });
            });
            steps.push(function () {
              log("index", "adding every word to the inverted index");
              build();
            });
            steps.push(function () {
              var t = Object.keys(index).length;
              log(
                "commit",
                n(PAGES.length, "page") +
                  ", " +
                  n(t, "unique word") +
                  " indexed",
              );
              ix.textContent = n(t, "unique word") + " indexed";
              setReady(true);
              busy = false;
              go.disabled = false;
              go.textContent = "Crawl again";
              log("ready", "type a query on the right");
              inp.focus({ preventScroll: true });
            });
            steps.forEach(function (f, i) {
              setTimeout(f, calmNow ? 0 : i * 170);
            });
          });
          inp.addEventListener("input", function () {
            show();
            clearTimeout(lt);
            lt = setTimeout(logQuery, 500);
          });
          $("rsform").addEventListener("submit", function (e) {
            e.preventDefault();
            clearTimeout(lt);
            logQuery();
          });
          [].forEach.call(exb, function (b) {
            b.addEventListener("click", function () {
              inp.value = b.textContent;
              show();
              clearTimeout(lt);
              logQuery();
            });
          });
        })();
}
