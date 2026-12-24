// Run before first paint, even when the React bundle is still downloading.
export const arrivalBoot = `(() => {
  const query = new URLSearchParams(location.search);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (location.pathname !== ${JSON.stringify(import.meta.env.BASE_URL)} || location.hash || query.has("project") || motion.matches) return;
  if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
  const root = document.documentElement;
  const events = new AbortController();
  const options = {signal: events.signal, capture: true, passive: true};
  function finish() {
    clearTimeout(fallback);
    events.abort();
    delete root.dataset.arrival;
    document.dispatchEvent(new Event("arrival-end"));
  }
  root.dataset.arrival = "active";
  let fallback = setTimeout(finish, 3000);
  // A late first paint must not cut off the last part of the landing.
  document.addEventListener("animationstart",e => {
    if (e.animationName !== "arrival-stage") return;
    clearTimeout(fallback);
    fallback = setTimeout(finish, 3000);
  },options);
  // The browser and router can restore the old offset at different times.
  // Any user input below removes this listener before native scrolling begins.
  window.addEventListener("scroll",() => {
    if (window.scrollY) window.scrollTo(0,0);
  },options);
  for (const event of ["wheel","touchstart","keydown","pagehide","pointerdown"]) {
    window.addEventListener(event,finish,options);
  }
  motion.addEventListener("change",finish,options);
  document.addEventListener("animationend",e => {
    if (e.animationName === "arrival-thread") {
      root.dataset.arrival = "live";
      document.dispatchEvent(new Event("arrival-live"));
      return;
    }
    if (e.animationName !== "arrival-stage") return;
    // Keep the running turn on this instance as the overlay is removed.
    document.querySelector(".code-turn")?.setAttribute("data-continue","");
    finish();
  },options);
})();`;
