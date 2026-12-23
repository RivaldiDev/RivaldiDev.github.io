import type { HoleDive } from "../blackhole-gl";
import { PLAN } from "./plan";
import { away, clamp01, put, smooth, span, type Stage } from "./types";

const { dive } = PLAN;

/** Where the hole is on screen at `t` of the dive, and its shadow's radius (px): as blackhole-gl.ts places it. */
export const holeAt = (t: number, vw: number, vh: number, out: { x: number; y: number; r: number }) => {
  const desktop = vw >= 1024;
  const x = desktop ? vw * 0.7 : vw * 0.52;
  const y = desktop ? vh * 0.48 : vh * 0.74;
  const r = desktop ? Math.min(vw * 0.085, vh * 0.15) : Math.min(vw * 0.15, vh * 0.085);
  const centre = smooth(0, 0.7, t);
  out.x = x + (vw / 2 - x) * centre;
  out.y = y + (vh / 2 - y) * centre;
  out.r = r * Math.pow((Math.hypot(vw, vh) * 0.56) / r, Math.pow(t, 1.5));
};

/** Wraps each letter (or word) in a span of its own that can move by itself. */
const split = (el: HTMLElement, by: "letter" | "word") => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  const out: HTMLElement[] = [];
  const piece = (text: string) => {
    const s = document.createElement("span");
    s.className = "inline-block";
    // One piece's shadow would darken the piece before it.
    s.style.textShadow = "none";
    s.textContent = text;
    out.push(s);
    return s;
  };
  for (const t of texts) {
    if (!t.data.trim()) continue;
    const parts = t.data.split(/(\s+)/).filter(Boolean);
    t.replaceWith(
      ...parts.map((part) => {
        if (!part.trim()) return document.createTextNode(" ");
        if (by === "word") return piece(part);
        // Letters stay in their word, so a line can still only break between words.
        const word = document.createElement("span");
        word.className = "inline-block whitespace-nowrap";
        word.append(...Array.from(part, piece));
        return word;
      }),
    );
  }
  return out;
};

interface Piece {
  el: HTMLElement;
  /** Its middle at rest, px from the hero's corner. */
  x: number;
  y: number;
  /** How much longer it is at full stretch: small things become strands, a button barely gives. */
  give: number;
  /** When it lets go: 0 the nearest to the hole, 1 the farthest. */
  order: number;
  used: boolean;
}

/** How long one piece falls, and how long after the first the last one lets go (screens). */
const FALL = 0.27;
const SPREAD = 0.22;

/**
 * The hero: its copy is pulled into the hole, nearest letters first, each one stretched towards it
 * on the way, while the camera swings over the disk and falls in after it.
 */
export function diveStage(hero: HTMLElement, holeDive: HoleDive): Stage {
  holeDive.on = true;
  const title = hero.querySelector("h1");
  const text = hero.querySelector("p");
  const stats = hero.querySelector("dl");
  const buttons = title?.parentElement?.querySelector<HTMLElement>("astro-island > div") ?? null;
  const scrim = title?.parentElement?.querySelector<HTMLElement>(":scope > [aria-hidden]") ?? null;
  const pieces: Piece[] = [];
  const add = (els: Iterable<Element | null>) => {
    for (const el of els) if (el instanceof HTMLElement) pieces.push({ el, x: 0, y: 0, give: 0, order: 0, used: true });
  };
  if (title) {
    title.setAttribute("aria-label", (title.textContent ?? "").replace(/\s+/g, " ").trim());
    add(split(title, "letter"));
    for (const line of Array.from(title.children)) line.setAttribute("aria-hidden", "true");
  }
  if (text) add(split(text, "word"));
  add([buttons, stats, ...(stats?.children ?? [])]);

  let reveal = 0; // how much taller than the screen the hero is (px): that much scrolls by first
  let start = 0; // when the first piece lets go
  const hole = { x: 0, y: 0, r: 0 };

  return {
    measure(f) {
      holeDive.high = f.vh;
      reveal = Math.max(0, hero.offsetHeight - f.vh);
      start = 0.04 + Math.min(0.3, reveal / f.vh);
      holeAt(0, f.vw, f.vh, hole);
      let near = Infinity;
      let far = 0;
      for (const p of pieces) {
        // On a phone the stats sit in one box, and fall as one.
        p.used = p.el === stats ? f.vw < 1024 : p.el.parentElement !== stats || f.vw >= 1024;
        // Offsets, not rectangles: they leave out the piece's own movement.
        let x = p.el.offsetWidth / 2;
        let y = p.el.offsetHeight / 2;
        for (let el: HTMLElement | null = p.el; el && el !== hero; el = el.offsetParent as HTMLElement | null) {
          x += el.offsetLeft;
          y += el.offsetTop;
        }
        p.x = x;
        p.y = y - reveal;
        p.give = Math.min(f.vw < 1024 ? 1.2 : 2.2, 84 / Math.max(1, p.el.offsetWidth, p.el.offsetHeight));
        p.order = Math.hypot(p.x - hole.x, p.y - hole.y);
        near = Math.min(near, p.order);
        far = Math.max(far, p.order);
      }
      for (const p of pieces) p.order = (p.order - near) / Math.max(1, far - near);
    },
    draw(f) {
      const t = span(Math.max(dive.from, start), dive.to, f.y);
      holeDive.t = t;
      if (f.y >= start + SPREAD + FALL) return away(hero);
      const falling = f.y > start;
      put(hero, "opacity", "1");
      put(hero, "pointerEvents", f.y > start + 0.1 ? "none" : "");
      put(hero, "transform", reveal ? `translate3d(0,${(-Math.min(reveal, f.y * f.vh)).toFixed(1)}px,0)` : "none");
      if (scrim) put(scrim, "opacity", (1 - smooth(start, start + 0.25, f.y)).toFixed(3));
      holeAt(t, f.vw, f.vh, hole);
      for (const p of pieces) {
        const k = falling && p.used ? clamp01((f.y - start - p.order * SPREAD) / FALL) : 0;
        put(p.el, "willChange", falling && p.used ? "transform, opacity" : "");
        if (k <= 0) {
          put(p.el, "transform", "none");
          put(p.el, "opacity", "1");
          continue;
        }
        // Slow to let go, then faster and faster, curving round with the disk.
        const e = k * k * (0.3 + 0.7 * k);
        const dx = p.x - hole.x;
        const dy = p.y - hole.y;
        const turn = -0.9 * e * k;
        const angle = Math.atan2(dy, dx) + turn;
        const r = Math.hypot(dx, dy) * (1 - e);
        const size = 1 - 0.88 * e;
        // Longer towards the hole and thinner across, most of all near the end, once the pieces
        // have drawn apart: earlier they would only run into each other.
        const pull = k * k * (3 - 2 * k);
        const long = size * (1 + p.give * pull);
        const thin = size * (1 - 0.35 * Math.min(1, p.give) * pull);
        const c = Math.cos(angle);
        const s = Math.sin(angle);
        // Turned back to upright, stretched along the way to the hole, and turned to it again.
        const ct = Math.cos(turn);
        const st = Math.sin(turn);
        const m11 = long * c * c + thin * s * s;
        const m12 = (long - thin) * c * s;
        const m22 = long * s * s + thin * c * c;
        put(
          p.el,
          "transform",
          `matrix(${(m11 * ct + m12 * st).toFixed(4)},${(m12 * ct + m22 * st).toFixed(4)},${(m12 * ct - m11 * st).toFixed(4)},${(m22 * ct - m12 * st).toFixed(4)},${(hole.x + r * c - p.x).toFixed(1)},${(hole.y + r * s - p.y).toFixed(1)})`,
        );
        put(p.el, "opacity", (1 - smooth(0.7, 1, k)).toFixed(3));
      }
    },
    // On a screen shorter than the hero, its last lines are in view only after a little scrolling.
    focus: () => (reveal ? start - 0.04 : 0),
  };
}
