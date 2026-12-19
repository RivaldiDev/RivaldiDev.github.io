import { initCosmicDots, type CosmicOptions } from "./blackhole";
import { initBlackHoleGL } from "./blackhole-gl";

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
  if (gpu) cosmicOpts.drawHole = false;
  else holeCanvas.style.display = "none";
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

// 3. Pure CSS IntersectionObserver reveals
const revealEls = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
if (reduced || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-in"));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -40px 0px", threshold: 0.04 }
  );
  revealEls.forEach((el) => io.observe(el));
}
