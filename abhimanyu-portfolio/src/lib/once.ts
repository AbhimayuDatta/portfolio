/** Runs a legacy demo initialiser exactly once for the element with this id (React StrictMode mounts effects twice in dev). */
export function once(rootId: string, init: () => void) {
  const el = document.getElementById(rootId);
  if (!el || el.dataset.init) return;
  el.dataset.init = "1";
  init();
}
