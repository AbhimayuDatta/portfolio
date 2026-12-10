import { useEffect, useState } from "react";
import { isChromium } from "../lib/env";

/** Shown once per session in browsers that are not Chromium-based. Dismissal persists in sessionStorage ("warnx"). */
export default function BrowserWarning() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem("warnx")) return; } catch { /* storage blocked */ }
    if (!isChromium()) setOpen(true);
  }, []);
  if (!open) return null;
  return (
    <div className="warn" id="warn" role="alert">
      <p>
        <b>Heads up:</b> you’re using a browser that isn’t Chromium-based (such as Firefox or Safari). Some effects here
        may look different or not work: the particle field, the liquid-glass refraction, the cursor physics and the
        scroll-built layout. The content and the demos still work. For the full experience, open this page in Chrome or Edge.
      </p>
      <button type="button" id="warnx" onClick={() => { setOpen(false); try { sessionStorage.setItem("warnx", "1"); } catch { /* ignore */ } }}>
        Dismiss
      </button>
    </div>
  );
}
