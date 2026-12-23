import { between, buildsAlong, buildsBank, groupsBefore, lookDown, sideOf } from "./camera";
import { BUILD_COUNT, PLAN, STOPS } from "./plan";
import { away, clamp01, mix, previewOpen, put, smooth, span, type Frame, type Stage } from "./types";

const { arrive, first, per, last, gone } = PLAN.builds;
/** Where the camera meets the title. */
const TITLE = first - 0.5;
/** How far each build hangs above (-) or below the middle, on a wide screen. */
const HANG = [-0.4, 0.7, -0.9, 0.5, -0.6, 1, -0.3, 0.8, -1, 0.4, -0.7, 0.9, -0.5, 0.6, -0.2];

/**
 * The flight past every build. They hang in a corridor, left and right by turns, and the camera
 * weaves down it: it swings over to each one, slows in front of it, and swings away, so that one
 * goes by on its own side. At a distance of 1 a build is in focus: drawn at its real size, so it
 * is sharp. Everything is placed by dividing by the distance.
 */
export function buildsStage(el: HTMLElement): Stage {
  const title = el.querySelector<HTMLElement>("h2")!;
  const hud = el.querySelector<HTMLElement>(".tour-builds-hud")!;
  const rail = hud.querySelector<HTMLElement>("b")!;
  const fade = hud.querySelector<HTMLElement>(".tour-builds-fade")!;
  const count = hud.querySelector<HTMLElement>(".tour-builds-count")!;
  const items = [...el.querySelectorAll<HTMLElement>(".tour-build")].map((li, i) => ({
    li,
    side: i % 2 ? 1 : -1,
    high: 0, // from the middle of the corridor, in px
    img: li.querySelector("img")!,
    gloss: li.querySelector<HTMLElement>(".tour-build-gloss")!,
    shade: li.querySelector<HTMLElement>(".tour-build-shade")!,
    caption: li.querySelector<HTMLElement>(".tour-build-caption")!,
  }));
  const end = items.length - 1;

  // The corridor, in px, set by the size of the screen.
  let w = 1; // a screen in focus
  let h = 1;
  let midX = 0; // where the eye is
  let midY = 0;
  let aside = 0; // how far to its own side a build sits when in focus
  let lane = 0; // from the middle of the corridor to a build
  let gap = 0.6; // depth between one and the next
  let leap = 0; // the extra depth between two groups
  let dim = 0.42; // how near a build is when it has faded out in passing
  let lean = 0; // how far a screen in focus is turned (degrees)
  let titleY = 0;
  let titleH = 0;
  let titleUp = 0; // how far it climbs as it goes by overhead
  let hudY = 0;
  let sunk = 0; // how far the look down has already lifted the last build when it is in focus
  let seen = 3.4; // how many places off a build begins to show

  let shown = -1;
  let idle = 0;

  /** The camera's place in the corridor, across and up, at each build. */
  const eyeX = (i: number) => sideOf(i) * (lane - aside);
  const eyeY = (i: number) => items[i < 0 ? 0 : i > end ? end : i].high - (i >= end ? sunk : 0);

  /** How deep in the corridor build `i` hangs. */
  const depth = (i: number) => i * gap + groupsBefore(i) * leap;

  const load = (i: number) => {
    const img = items[i]?.img;
    if (img && img.loading !== "eager") img.loading = "eager";
  };

  const drawTitle = (f: Frame) => {
    // It comes up out of the distance, rests, and goes by overhead.
    const come = span(arrive, TITLE, f.y);
    const go = span(TITLE, first - 0.12, f.y);
    const o = smooth(0.1, 0.5, come) * (1 - smooth(0.25, 0.62, go));
    if (o <= 0.001) return away(title);
    const near = 1 - come;
    const s = (1 / (1 + 5 * near * near)) * (1 + 1.2 * go * go);
    const y = mix(midY - titleH / 2, titleY, 1 - near * near) - go * go * titleUp;
    put(title, "opacity", o.toFixed(3));
    put(title, "willChange", "transform, opacity");
    put(title, "transform", `translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`);
  };

  return {
    measure(f) {
      const vw = el.clientWidth;
      const short = f.vh < 480;
      const tall = f.vh > vw * 1.1;
      const top = short ? 72 : 92; // under the nav
      const foot = short ? 30 : 54; // the counter's place
      const words = short ? 58 : f.small ? 74 : Math.min(96, 62 + vw * 0.014);
      const room = f.vh - top - foot - words;
      w = Math.round(Math.min(tall ? vw * 0.6 + 132 : vw * 0.52, vw - 36, room * 1.58, 1180));
      h = w * 0.627;
      el.style.setProperty("--w", `${w}px`);
      midX = vw / 2;
      // The screen and its words together sit in the middle of what is free.
      midY = top + (f.vh - top - foot - words) / 2;
      if (tall) {
        // Upright there is no room beside a screen: the next one waits above it or below it.
        aside = 0;
        lane = vw * 0.31;
        gap = 0.72;
        lean = 4;
        dim = 0.56; // it would lie over the next one
        seen = 2.95; // the third would show beside the words of the one in focus
        // Just far enough to clear the words when it is below, or the screen's top when above.
        const down = (h / 2 + words + 6) * (1 + gap) + h / 2;
        const up = (h / 2 + 14) * (1 + gap) + h / 2;
        items.forEach((it, i) => (it.high = i ? items[i - 1].high + (i % 2 ? down : -up) : 0));
      } else {
        aside = Math.min(vw * 0.13, (vw - w) / 2 - 24);
        lane = (vw * 0.56 + aside) / 2;
        gap = 0.6;
        lean = 7;
        dim = 0.42;
        seen = 3.4;
        items.forEach((it, i) => (it.high = HANG[i % HANG.length] * f.vh * 0.1));
      }
      leap = gap * 2.2;
      titleH = title.offsetHeight;
      titleY = f.vh * 0.33 - titleH / 2;
      titleUp = f.vh * (short ? 0.12 : 0.45); // on a phone on its side the nav is right above it
      hudY = f.vh - foot + (short ? 4 : 12);
      sunk = lookDown(last) * f.vh;
      const sizes = `${Math.ceil(w / 40) * 40}px`; // in steps: a new value makes the browser choose again
      for (const it of items) if (it.img.sizes !== sizes) it.img.sizes = sizes;
    },

    draw(f) {
      if (f.y <= arrive || f.y >= gone) {
        // The first ones are fetched while the camera is still at the networks.
        if (f.y > PLAN.networks.arrive && f.y <= arrive) for (let i = 0; i < 3; i++) load(i);
        return away(el);
      }
      put(el, "opacity", "1");
      put(el, "transform", "none");
      drawTitle(f);

      // Nothing sways behind an open preview.
      if (!previewOpen()) idle += f.dt;

      const u = buildsAlong(f.y);
      const at = Math.max(0, Math.min(end, Math.round(u)));
      const cx = between(u, eyeX);
      const cy = between(u, eyeY);
      const before = Math.floor(u);
      const deep = mix(depth(before), depth(before + 1), u - before);
      // Before the first they are much farther off, and come up fast.
      const far = u < 0 ? 0.9 * u * u : 0;
      const under = f.vh * (0.1 * smooth(0, 0.8, -u) - lookDown(f.y)); // and lower, below the title
      // The camera banks into its turns.
      const bank = buildsBank(f.y);
      const turn = (bank * 180) / Math.PI;
      const cos = Math.cos(bank);
      const sin = Math.sin(bank);

      for (let i = at; i <= at + 3; i++) load(i);
      load(at - 1);

      for (let i = 0; i <= end; i++) {
        const it = items[i];
        const d = 1 + depth(i) - deep + far;
        const off = Math.abs(i - u);
        // In out of the distance, out as it goes by.
        const o = smooth(1 + gap * seen + 5 * clamp01(-u), 1 + gap * 1.9, d) * smooth(dim, dim + 0.28, d);
        if (i < at - 1 || i > at + 3 || o <= 0.003) {
          away(it.li);
          put(it.gloss, "willChange", "");
          put(it.shade, "willChange", "");
          continue;
        }
        const s = 1 / d;
        const sway = Math.sin(idle * 0.7 + i * 1.9);
        const x = (it.side * lane - cx) * s;
        const y = (it.high - cy + sway * h * 0.006) * s;
        const px = midX + x * cos - y * sin;
        const py = midY + under + x * sin + y * cos;
        // Turned to face the flight path: a little in focus, more down the corridor, most in passing.
        const yaw = -it.side * (lean + 17 * smooth(0.1, 1, off) + (d < 1 ? 14 * (1 - d) : 0)) + Math.sin(idle * 0.5 + i) * 0.6;
        put(it.li, "opacity", o.toFixed(3));
        put(it.li, "pointerEvents", off < 1.3 && d > 0.7 ? "auto" : "none");
        put(it.li, "zIndex", String(100 - i));
        put(it.li, "willChange", "transform, opacity");
        put(
          it.li,
          "transform",
          `translate3d(${(px - w / 2).toFixed(1)}px,${(py - h / 2).toFixed(1)}px,0) rotate(${turn.toFixed(2)}deg) scale(${s.toFixed(4)}) perspective(${(w * 1.7).toFixed(0)}px) rotateY(${yaw.toFixed(2)}deg)`,
        );
        // The words are for the one in focus: gone before they reach the edge or the counter.
        const words = 1 - (i < u ? smooth(0.04, 0.17, off) : smooth(0.35, 0.75, off));
        put(it.caption, "opacity", words.toFixed(3));
        put(it.caption, "pointerEvents", words > 0.3 ? "" : "none"); // nothing to press where nothing shows
        // Darker with distance, so the one in focus is the brightest thing in the picture.
        put(it.shade, "willChange", "opacity");
        put(it.shade, "opacity", i > u ? (0.45 * smooth(0.15, 1, off) + 0.35 * smooth(1, 2.6, off)).toFixed(3) : "0");
        put(it.gloss, "willChange", "transform");
        put(it.gloss, "transform", `translate3d(${((u - i) * 95 + 42).toFixed(2)}%,0,0)`);
      }

      const h1 = smooth(-0.9, -0.2, u) * (1 - smooth(end + 0.12, end + 0.5, u));
      if (h1 <= 0.001) away(hud);
      else {
        put(hud, "opacity", h1.toFixed(3));
        put(hud, "transform", `translate3d(0,${hudY.toFixed(1)}px,0)`);
        // Nothing passes under it at the last one, and the horizon is not to be cut off there.
        put(fade, "opacity", (1 - smooth(end - 0.35, end - 0.05, u)).toFixed(3));
      }
      put(rail, "transform", `scaleX(${clamp01((u + 1) / (end + 1)).toFixed(4)})`);
      if (at !== shown) {
        shown = at;
        count.textContent = `${String(at + 1).padStart(2, "0")} / ${items.length}`;
      }
    },

    focus(target) {
      const i = items.findIndex((it) => it.li.contains(target));
      return i < 0 ? STOPS.projects : first + Math.min(i, BUILD_COUNT - 1) * per;
    },
  };
}
