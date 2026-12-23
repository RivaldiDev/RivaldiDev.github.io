import { initCosmicDots, type CosmicOptions } from "./blackhole";
import { holeDive, initBlackHoleGL } from "./blackhole-gl";
import { initSectionTransitions } from "./section-transitions";

const root = document.documentElement;
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
if (!reduced) root.classList.add("js-ready");

// 1. Backdrop: dot-matrix starfield, plus the hero black hole on the GPU.
//    ?bh=paint or ?bh=dots forces the 2D black hole for comparison.
const cosmicOpts: CosmicOptions = { drawHole: true };
const holeCanvas = document.getElementById("hole-gl");
if (holeCanvas instanceof HTMLCanvasElement) {
  const forced2d = new URLSearchParams(window.location.search).has("bh");
  const gpu = forced2d ? null : initBlackHoleGL(holeCanvas, () => (cosmicOpts.drawHole = true), document.getElementById("top"));
  // The scroll tour (tour/tour.ts), on a page laid out for it. Without the GPU, or with reduced
  // motion, that page stays an ordinary one: its sections one under the other. The page brings the
  // tour's code itself, ahead of this script, so the others do not carry it.
  if (gpu && !reduced) window.startTour?.(holeDive);
  if (gpu) cosmicOpts.drawHole = false;
  else holeCanvas.style.display = "none";
  // The loading screen waits for the hole's first frame; without the GPU hole there is none.
  if (!gpu || reduced) requestAnimationFrame(() => window.dispatchEvent(new Event("bh:frame")));
} else {
  window.dispatchEvent(new Event("bh:frame"));
}
const cosmicCanvas = document.getElementById("cosmic-dots");
if (cosmicCanvas instanceof HTMLCanvasElement) {
  initCosmicDots(cosmicCanvas, cosmicOpts);
}

// 2. Scroll progress bar (single passive listener, rAF-throttled)
const progressBar = document.querySelector<HTMLElement>(".scroll-progress");
let scrollTick = false;
const updateScroll = () => {
  scrollTick = false;
  if (!progressBar) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const p = Math.min(1, Math.max(0, window.scrollY / max));
  progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
};

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTick) {
      scrollTick = true;
      requestAnimationFrame(updateScroll);
    }
  },
  { passive: true }
);
updateScroll();

// 3. Section transitions (section-transitions.ts): each handoff between sections has its own
//    scroll-driven motion: into the black hole, a panel dealt over the networks, a horizon rising.
if (!reduced && !document.getElementById("tour-track")) initSectionTransitions();

// 4. Service worker: keeps code and images cached between visits (public/sw.js).
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
