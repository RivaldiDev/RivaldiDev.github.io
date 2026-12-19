import { initCosmicDots } from "./blackhole";

const root = document.documentElement;
const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
if (!reduced) root.classList.add("js-ready");

// 1. Unified all-section Gargantua dot-matrix renderer
const cosmicCanvas = document.getElementById("cosmic-dots");
if (cosmicCanvas instanceof HTMLCanvasElement) {
  initCosmicDots(cosmicCanvas);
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
