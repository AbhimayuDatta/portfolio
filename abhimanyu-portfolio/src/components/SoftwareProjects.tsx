import { useEffect } from "react";
import { once } from "../lib/once";
import { initRhatBox } from "../legacy/rhatbox";
import { initSearch } from "../legacy/search";

/** Rhat-Box and Rust-Search-Engine run on their original browser-side logic (legacy/rhatbox.ts, legacy/search.ts). */
export default function SoftwareProjects() {
  useEffect(() => {
    once("rb", initRhatBox);
    once("rs", initSearch);
  }, []);
  return (
    <section className="sec" id="software">
      <h2>The Rust and Java projects, briefly</h2>
      <div className="body">
        <p className="lede">
          <a href="https://github.com/AbhimayuDatta/Rhat-Box">Rhat-Box</a> is an async TCP chat server in Rust that handles many clients at once with ownership-safe message passing.
        </p>
        <div className="w" id="rb" data-build="Rhat-Box demo">
          <h3>Rhat-Box, running in your browser</h3>
          <p className="h">
            A small model of how the Rust server works: every message goes into one channel and is sent to every connected client. Messages disappear after 20 seconds. Nothing is stored or sent to any server. Open this page in a second tab and the two tabs will chat with each other.
          </p>
          <div className="rbgrid">
            <div>
              <div className="rbhead">Server log</div>
              <div className="rblog" id="rblog" role="log" aria-live="off" aria-label="Server log" tabIndex={0} data-lenis-prevent />
            </div>
            <div>
              <div className="rbhead">Chat<span id="rbwho" /></div>
              <ul className="rbmsgs" id="rbmsgs" aria-live="polite" aria-label="Messages" tabIndex={0} data-lenis-prevent />
              <form className="rbrow" id="rbform" autoComplete="off">
                <label className="sr" htmlFor="rbin">Your message</label>
                <input id="rbin" maxLength={100} placeholder="Say something…" disabled />
                <button className="btn" id="rbsend" type="submit" disabled>Send</button>
              </form>
            </div>
          </div>
          <p className="small" style={{ marginTop: 14 }}>
            ferris, pico and nano are scripted bots, so this is a simulation and not the real server. The real one is in the GitHub repo linked above.
          </p>
          <noscript>
            <p className="small">This demo needs JavaScript. In short: every message goes into one channel and is sent to every connected client.</p>
          </noscript>
        </div>
        <p className="lede">
          <a href="https://github.com/AbhimayuDatta/Rust-search-engine">Rust-Search-Engine</a> is a search engine in Rust. It crawls web pages, builds a full-text index with the tantivy library, and serves search through an axum web server. I built it to learn how indexing works.
        </p>
        <div className="w" id="rs" data-build="Search engine demo">
          <h3>Rust-Search-Engine, running in your browser</h3>
          <p className="h">
            A small model of the pipeline in the repo: crawl pages, build an inverted index, then rank results with BM25. The real project uses a Rust crate for each step (reqwest and scraper to crawl, tantivy to index, axum to serve). This demo uses 8 made-up pages and runs only in your browser.
          </p>
          <div className="row">
            <button type="button" id="rsgo">Crawl 8 pages</button>
            <span className="small mzinfo" id="rsidx" />
          </div>
          <form className="rbrow" id="rsform" autoComplete="off" style={{ marginBottom: 14 }}>
            <label className="sr" htmlFor="rsin">Search query</label>
            <input id="rsin" type="search" maxLength={40} placeholder="Crawl the pages first, then search" disabled />
          </form>
          <div className="row" id="rsex">
            <span className="small">Try:</span>
            <button type="button" disabled>ownership</button>
            <button type="button" disabled>inverted index</button>
            <button type="button" disabled>async tokio</button>
            <button type="button" disabled>bm25 ranks</button>
          </div>
          <div className="rbgrid">
            <div>
              <div className="rbhead">Pipeline log</div>
              <div className="rblog" id="rsidxl" role="log" aria-live="off" aria-label="Crawler and index log" tabIndex={0} data-lenis-prevent />
            </div>
            <div>
              <div className="rbhead">Results<span id="rsstat" /></div>
              <ul className="rsres" id="rsres" aria-live="polite" aria-label="Search results" tabIndex={0} data-lenis-prevent />
            </div>
          </div>
          <p className="small" style={{ marginTop: 14 }}>
            This is a simplified simulation, not the real tool. It matches whole words and treats a multi-word query as “any of these words”. The real code is in the GitHub repo linked above.
          </p>
          <noscript>
            <p className="small">This demo needs JavaScript. In short: pages are crawled, every word is added to an inverted index, and results are ranked with BM25.</p>
          </noscript>
        </div>
        <p className="lede">
          <a href="https://github.com/AbhimayuDatta/Simple-Banking">Simple-Banking</a> is a Java console banking system with accounts, deposits, withdrawals and basic saved data.
        </p>
      </div>
    </section>
  );
}
