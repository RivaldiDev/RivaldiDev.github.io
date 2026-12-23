/**
 * The scroll tour: the whole home page as one flight, seen by one camera.
 *
 *   black hole -> lightspeed -> the networks in orbit -> past every build -> down to the horizon
 *
 * The page is a tall empty track (#tour-track) and its sections are fixed layers over one sky. The
 * scroll sets where the camera should be; the camera glides there, so a wheel's steps never show.
 * Each part of the flight is a stage in its own file, placed on the scroll by plan.ts.
 * Without this script the same page is an ordinary one, its sections one under the other.
 */
import { PLAN, STOPS, type StopId } from "./plan";
import { clamp01, previewOpen, type Frame, type Stage } from "./types";
import type { HoleDive } from "../blackhole-gl";
import { initSky } from "./sky-gl";
import { diveStage } from "./dive";
import { networksStage } from "./networks";
import { buildsStage } from "./builds";
import { landingStage } from "./landing";
import { skyStage } from "./sky";

declare global {
  interface Window {
    /** Set by the tour's own page, so that no other page loads the tour; called by site.ts. */
    startTour?: typeof initTour;
    /** The running tour, for the nav: where a stop is on the page (px), and which one we are at. */
    tour?: { stop(id: StopId): number; current(): StopId };
  }
}

/** How quickly the camera closes on the scroll (1/s), and the layout on the screen's new height. */
const GLIDE = 7;
const SETTLE = 10;

export function initTour(hole: HoleDive): boolean {
  // Not just "tour": the browser would make window.tour that element, and the nav would take it for a tour.
  const track = document.getElementById("tour-track");
  const hero = document.getElementById("top");
  const nets = document.getElementById("networks");
  const builds = document.getElementById("projects");
  const foot = document.getElementById("contact");
  if (!track || !hero || !nets || !builds || !foot) return false;
  const sky = initSky();
  if (!sky) return false;

  document.documentElement.classList.add("tour");
  track.dataset.total = String(PLAN.total);
  track.style.height = `${((PLAN.total + 1) * 100).toFixed(1)}lvh`;

  const layers: [HTMLElement, Stage][] = [
    [hero, diveStage(hero, hole)],
    [nets, networksStage(nets)],
    [builds, buildsStage(builds)],
    [foot, landingStage(foot)],
  ];
  const stages: Stage[] = [skyStage(sky), ...layers.map(([, s]) => s)];

  // The scroll's length is counted in the screen's height with a phone's address bar away, so the
  // bar coming and going moves nothing along the flight.
  let length = 1;
  let place = 0; // where the scroll is, in screens
  const px = (y: number) => clamp01(y / PLAN.total) * length;
  const read = () => (place = clamp01(window.scrollY / length) * PLAN.total);
  const fly = (y: number, behavior: ScrollBehavior) => window.scrollTo({ top: px(y), behavior });

  const f: Frame = { y: 0, v: 0, vw: 0, vh: 0, time: 0, dt: 0, small: false };
  let high = 0; // the screen's height now, which f.vh follows
  let trackH = 0;
  const layOut = () => {
    for (const s of stages) s.measure?.(f);
  };
  const measure = () => {
    const vw = window.innerWidth;
    const h = track.offsetHeight;
    const turned = vw !== f.vw || h !== trackH;
    high = window.innerHeight;
    f.vw = vw;
    f.small = vw < 800;
    // Only the address bar moved: the layout glides to the new height (see frame).
    if (turned) f.vh = high;
    if (turned) {
      const started = trackH > 0;
      trackH = h;
      length = Math.max(1, Math.min((h * PLAN.total) / (PLAN.total + 1), document.documentElement.scrollHeight - high));
      // Another size, so another length: put the reader back at the same place on the flight.
      if (started) fly(place, "instant");
    }
    layOut();
  };

  window.tour = {
    stop: (id) => px(STOPS[id]),
    current: () => {
      if (place >= PLAN.landing.from + (PLAN.landing.to - PLAN.landing.from) * 0.4) return "contact";
      if (place >= PLAN.builds.arrive + 0.15) return "projects";
      if (place >= PLAN.networks.arrive) return "networks";
      return "top";
    },
  };

  // Links to a section go to its stop: the sections are fixed, so there is nothing to scroll to.
  // Otherwise they do what links do: the address changes, Back returns to where the reader was
  // (kept in the history entry), and Tab goes on from the section.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    const id = a?.getAttribute("href")?.slice(1) as StopId | undefined;
    if (!id || !(id in STOPS)) return;
    e.preventDefault();
    if (location.hash !== `#${id}`) {
      history.replaceState({ ...history.state, tour: place }, "");
      history.pushState({ tour: STOPS[id] }, "", `#${id}`);
    }
    fly(STOPS[id], "smooth");
    const section = document.getElementById(id);
    if (section) section.tabIndex = -1;
    section?.focus({ preventScroll: true });
  });
  // Back, Forward, or another # in the address.
  const follow = () => {
    const y = (history.state as { tour?: number } | null)?.tour ?? STOPS[location.hash.slice(1) as StopId];
    if (typeof y === "number") fly(y, "instant");
  };
  window.addEventListener("popstate", follow);
  window.addEventListener("hashchange", follow);

  // Tabbing to something that is not in view flies there. Coming back to the browser's tab also
  // gives focus, to what had it before: the reader has not moved, so neither does the page.
  let left: Element | null = null;
  window.addEventListener("blur", () => (left = document.activeElement));
  document.addEventListener("focusin", (e) => {
    const el = e.target as Element;
    const back = el === left;
    left = null;
    if (back || previewOpen() || !el.matches?.(":focus-visible")) return;
    for (const [layer, stage] of layers) {
      if (el === layer || !layer.contains(el)) continue;
      const y = stage.focus?.(el);
      if (typeof y === "number" && Math.abs(y - place) > 0.12) fly(y, "smooth");
    }
  });

  let last = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    if (document.hidden) {
      last = 0;
      return;
    }
    f.dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    f.time += f.dt;
    if (f.vh !== high) {
      f.vh += (high - f.vh) * (1 - Math.exp(-f.dt * SETTLE));
      if (Math.abs(high - f.vh) < 0.5) f.vh = high;
      layOut();
    }
    const before = f.y;
    f.y += (place - f.y) * (1 - Math.exp(-f.dt * GLIDE));
    if (Math.abs(place - f.y) < 0.0004) f.y = place;
    f.v = f.dt ? (f.y - before) / f.dt : 0;
    for (const s of stages) s.draw(f);
  };

  measure();
  // A link to a section starts there; a reload stays where it was.
  const hash = location.hash.slice(1);
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (hash in STOPS && hash !== "top" && (!visit || visit.type === "navigate")) fly(STOPS[hash as StopId], "instant");
  f.y = read();
  for (const s of stages) s.draw(f);
  // First of the scroll's listeners (capture), so the nav's asks where we are after this. A turned
  // phone can scroll before it says it has turned: that is not the reader moving.
  window.addEventListener("scroll", () => window.innerWidth === f.vw && read(), { passive: true, capture: true });
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("load", measure);
  window.addEventListener("site:ready", measure); // the scrollbar comes back as the loading screen goes
  document.fonts?.ready.then(measure);
  requestAnimationFrame(frame);
  return true;
}
