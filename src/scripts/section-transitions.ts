/**
 * Section transitions for the home page. Each handoff from one section to the next has its own
 * motion, matched to what the sections are; all of it follows the scroll (no timers: stop
 * scrolling and it stops, scroll back and it plays in reverse).
 *
 *   Hero -> Networks    warp: scrolling down flies you into the black hole. The hero rushes past
 *                       the camera toward the hole and blurs away; Supported Networks comes up out
 *                       of the hole's depth, small and soft, and settles.
 *   Networks -> Projects  stack: the networks strip pins in the middle of the screen, and Launchpad
 *                       Previews is dealt over it as a solid panel; the strip shrinks and darkens.
 *   Projects -> Footer  tilt and rise: the projects panel tips back over its bottom edge, laid down
 *                       toward the horizon, while the footer and its galaxy rise like a planet.
 *
 * A section in place carries no transform, filter or dimming at all. The stack's layout (pinning,
 * the panel, the dimming overlay) is in global.css under html.tx.
 */

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const out3 = (x: number) => 1 - Math.pow(1 - x, 3);

/** The element's top in the document, from layout (unaffected by the transforms set here). */
const docTop = (el: HTMLElement) => {
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop;
  return y;
};

/** Where the black hole is on screen, as blackhole-gl.ts places it (it drifts up as you scroll). */
const holeAt = (vw: number, vh: number, sy: number) => {
  const desktop = vw >= 1024;
  return { x: desktop ? vw * 0.7 : vw * 0.52, y: (desktop ? vh * 0.48 : vh * 0.74) - sy * 0.78 };
};

/** The fixed nav's bottom edge (its top offset plus its height), kept clear by the pinned strip. */
const NAV = 72;

export function initSectionTransitions() {
  const hero = document.getElementById("top");
  const nets = document.getElementById("networks");
  const main = document.querySelector<HTMLElement>("main");
  const foot = document.getElementById("contact");
  if (!hero || !nets || !main || !foot) return;
  document.documentElement.classList.add("tx");

  // Writes only what changed: rewriting the same inline style every frame still costs a style pass.
  const last = new WeakMap<HTMLElement, Record<string, string>>();
  const set = (el: HTMLElement, prop: string, value: string) => {
    let m = last.get(el);
    if (!m) last.set(el, (m = {}));
    if (m[prop] === value) return;
    m[prop] = value;
    if (prop === "visibility") flipped = true;
    if (prop.startsWith("--")) {
      if (value) el.style.setProperty(prop, value);
      else el.style.removeProperty(prop);
    } else (el.style as unknown as Record<string, string>)[prop] = value;
  };
  const PROPS = ["transform", "transformOrigin", "opacity", "filter", "willChange", "visibility", "--tx-dim"];
  /** In place: nothing set at all. */
  const rest = (el: HTMLElement, keep: string[] = []) => PROPS.forEach((p) => keep.includes(p) || set(el, p, ""));

  // The space between the strip and the panel (main's margin-top, global.css): the strip holds
  // there, pinned and alone, before the panel arrives. Read on resize, not every frame.
  let gap = 0;
  const measure = () => (gap = parseFloat(getComputedStyle(main).marginTop) || 0);
  measure();

  let tick = false;
  let seen = "";
  // A section shown or hidden this frame: the glass nav's picture of the page is out of date.
  let flipped = false;
  const place = (force = false) => {
    tick = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sy = window.scrollY;
    const key = `${vw}x${vh}@${sy}`;
    if (!force && key === seen) return;
    seen = key;
    // Read every measure first, then write, so the page lays out once.
    const heroH = hero.offsetHeight;
    const netsH = nets.offsetHeight;
    const mainTop = docTop(main) - sy; // main is not pinned: its layout top is its live top
    const mainH = main.offsetHeight;
    const footTop = docTop(foot) - sy;
    const footH = foot.offsetHeight;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    const netsTop = mainTop - gap - netsH; // where the strip would be, unpinned
    const hole = holeAt(vw, vh, sy);

    // ---- Hero: into the black hole. The copy fades early, so it never drifts under the nav. ----
    {
      const l = clamp01(sy / (heroH * 0.85));
      // The copy fades over a set distance of scroll, so a short hero (a phone on its side) does
      // not flash out, and a tall one is gone before its headline reaches the nav.
      const f = clamp01(sy / Math.max(heroH * 0.85, 650));
      if (l <= 0.001) rest(hero);
      else if (l >= 0.999 || f >= 0.26) {
        // Gone (faded out): hidden outright, and no longer scaled past the screen.
        rest(hero, ["visibility"]);
        set(hero, "visibility", "hidden");
      } else {
        const L = l * l;
        set(hero, "visibility", "");
        set(hero, "willChange", "transform, opacity, filter");
        set(hero, "transformOrigin", `${hole.x.toFixed(0)}px ${(hole.y + sy).toFixed(0)}px`);
        set(hero, "transform", `scale(${(1 + 1.8 * L).toFixed(4)})`);
        set(hero, "opacity", (1 - smooth(0.02, 0.26, f)).toFixed(3));
        const blur = 16 * L;
        set(hero, "filter", blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "");
      }
    }

    // ---- Networks: out of the hole's depth, pinned below the nav, then covered by the panel ----
    {
      // Pinned centred in the space below the nav; one taller than that (a phone on its side)
      // pins with its bottom edge at the screen's bottom, so all of it has been seen.
      const room = vh - NAV;
      const stick = netsH <= room ? NAV + (room - netsH) / 2 : vh - netsH;
      set(nets, "top", `${stick.toFixed(0)}px`);
      const restAt = Math.max(stick, 0);
      // In: from its top at the screen's bottom until it has nearly reached its pinned place.
      const e = clamp01((vh - netsTop) / Math.max(1, vh - restAt) / 0.92);
      // Covered: from the panel's top at the screen's bottom until it reaches the strip's top.
      const k = smooth(0, 1, clamp01((vh - mainTop) / Math.max(1, vh - restAt)));
      // One continuous composition of both, so the handoff between them cannot jump.
      const E = out3(e);
      const opacity = smooth(0.12, 0.7, e) * (1 - k);
      const idle = opacity < 0.01;
      nets.classList.toggle("tx-idle", idle);
      if (e >= 0.999 && k <= 0.001) rest(nets);
      else if (idle) {
        rest(nets, ["visibility"]);
        set(nets, "visibility", "hidden");
      } else {
        const oy = Math.min(vh * 0.9, Math.max(vh * 0.08, hole.y)) - Math.max(netsTop, stick);
        set(nets, "visibility", "");
        set(nets, "willChange", "transform, opacity, filter");
        set(nets, "transformOrigin", e < 0.999 ? `${hole.x.toFixed(0)}px ${oy.toFixed(0)}px` : "50% 50%");
        set(nets, "transform", `scale(${((0.3 + 0.7 * E) * (1 - 0.14 * k)).toFixed(4)})`);
        set(nets, "opacity", opacity.toFixed(3));
        const blur = (1 - E) * 10;
        set(nets, "filter", blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "");
      }
    }

    // ---- Projects: dealt over the strip (by layout), then laid back and gone by the page's end ----
    {
      const bottom = mainTop + mainH;
      // From its bottom at the screen's bottom (or, for a panel shorter than the screen, from its
      // top at the screen's top) until the end of the page, wherever that leaves it.
      const to = bottom + sy - maxScroll; // its bottom at the end of the page
      // A short hold flat (both rows in full view) before it tips, and at least a third of a
      // screen of scroll to tip over, however little page is left below it (a tall tablet).
      const from = Math.max(Math.min(vh, mainH) - 80, Math.min(vh, to + vh * 0.35));
      const l = clamp01((from - bottom) / Math.max(1, from - to));
      if (l <= 0.001) rest(main);
      else if (l >= 0.999) {
        rest(main, ["visibility"]);
        set(main, "visibility", "hidden");
      } else {
        const L = smooth(0, 1, l);
        set(main, "visibility", "");
        set(main, "willChange", "transform, opacity");
        set(main, "transformOrigin", "50% 100%");
        set(main, "transform", `perspective(1000px) rotateX(${(58 * L).toFixed(2)}deg) scale(${(1 - 0.12 * L).toFixed(4)})`);
        set(main, "--tx-dim", (0.75 * L).toFixed(3));
        set(main, "opacity", (1 - smooth(0.5, 1, l)).toFixed(3));
      }
      main.classList.toggle("tx-idle", l >= 0.9);
    }

    // ---- Footer: rises like a planet (body clips it, so the page's height never changes) ----
    {
      const e = clamp01((vh - footTop) / Math.min(vh * 0.85, footH * 0.95));
      if (e >= 0.999) rest(foot);
      else if (e <= 0.001) {
        // Still below the screen: no layer kept for it, and its animations wait.
        rest(foot, ["visibility"]);
        set(foot, "visibility", "hidden");
      } else {
        set(foot, "visibility", "");
        const E = out3(e);
        set(foot, "willChange", "transform, opacity");
        set(foot, "transform", `translate3d(0, ${((1 - E) * 220).toFixed(1)}px, 0)`);
        set(foot, "opacity", smooth(0, 0.8, e).toFixed(3));
      }
      foot.classList.toggle("tx-idle", e <= 0.001);
    }
    if (flipped) {
      flipped = false;
      window.dispatchEvent(new Event("glass-repaint"));
    }
  };

  const ask = () => {
    if (!tick) {
      tick = true;
      requestAnimationFrame(() => place());
    }
  };
  const again = () => {
    measure();
    requestAnimationFrame(() => place(true));
  };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", again);
  window.addEventListener("load", again);
  place(true);
}
