import { climb, landingBank, LAND_BANK } from "./camera";
import { PLAN } from "./plan";
import { away, mix, put, smooth, span, type Stage } from "./types";

/**
 * The arrival: down out of open space onto the rim of something far larger than the screen.
 *
 * Far off it is a small bright curve, low and to one side. The camera closes on it (its size is
 * one over the distance, so it swells late, as a real approach does), levels out of its bank and
 * brakes; light breaks over the edge; the headline rises out from behind the edge into that light,
 * and the paragraph and buttons come up on the surface.
 *
 * Everything round is one body, .landing-globe, that moves and grows about the horizon's crest.
 * It is laid out in the image's own unit (--unit, see global.css) and has the image's own box: the
 * buttons' glass passes over an element without a size, and would see no galaxy behind it.
 */

/** The image: its width, and how far under its top the crest is, in its units (global.css). */
const WIDTH = 0.9;
const CREST = 0.055;
/** The body's radius in the same units, and how far off it starts (1 is where we land). */
const RADIUS = 0.915;
const FAR = 7;

const { from, to } = PLAN.landing;

/** A canvas laid out in image units, its origin on the crest of the horizon. */
function plate(name: string, w: number, box: { x: number; top: number; bottom: number }) {
  const canvas = document.createElement("canvas");
  canvas.className = name;
  // The buttons' glass takes a picture of what is behind it: these add nothing to it.
  canvas.dataset.glassSkip = "";
  const k = w / (box.x * 2); // px per unit
  canvas.width = w;
  canvas.height = Math.round((box.bottom - box.top) * k);
  const c = canvas.getContext("2d")!;
  c.scale(k, k);
  c.translate(box.x, -box.top);
  return { canvas, c };
}

/** Light along the edge: [distance from the edge, strength] stops, fading out to the sides. */
function edgeLight(c: CanvasRenderingContext2D, stops: [number, number][], reach: number) {
  const r0 = RADIUS + stops[0][0];
  const r1 = RADIUS + stops[stops.length - 1][0];
  const g = c.createRadialGradient(0, RADIUS, r0, 0, RADIUS, r1);
  for (const [d, a] of stops) g.addColorStop((RADIUS + d - r0) / (r1 - r0), `rgba(240,244,250,${a})`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, RADIUS, r1, 0, Math.PI * 2);
  c.arc(0, RADIUS, r0, 0, Math.PI * 2, true);
  c.fill();
  const side = c.createLinearGradient(-reach, 0, reach, 0);
  for (let i = 0; i <= 16; i++) {
    const x = Math.abs(i / 8 - 1);
    side.addColorStop(i / 16, `rgba(0,0,0,${Math.pow(Math.cos((x * Math.PI) / 2), 1.6).toFixed(3)})`);
  }
  c.globalCompositeOperation = "destination-in";
  c.fillStyle = side;
  c.fillRect(-2, -1, 4, 3);
}

/**
 * A soft light, painted once pixel by pixel (paint(), some milliseconds of work): `at` gives its strength from the middle (0, 0) to the
 * sides (1). Faint wide glows show rings in 256 steps, so each step's edge is broken up by noise.
 */
function glow(name: string, w: number, h: number, at: (x: number, y: number) => number) {
  const canvas = document.createElement("canvas");
  const paint = () => {
    const c = canvas.getContext("2d")!;
    const image = c.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i += 4) {
        const u = ((x + 0.5) / w) * 2 - 1;
        const v = ((y + 0.5) / h) * 2 - 1;
        // To nothing at the sides, whatever the light does: no box around it.
        const a = at(u, v) * (1 - smooth(0.6, 1, Math.hypot(u, v)));
        image.data[i] = 238;
        image.data[i + 1] = 242;
        image.data[i + 2] = 250;
        image.data[i + 3] = Math.floor(Math.min(1, a) * 255 + Math.random());
      }
    }
    c.putImageData(image, 0, 0);
  };
  canvas.className = name;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.glassSkip = "";
  canvas.width = w;
  canvas.height = h;
  return { canvas, paint };
}

/** When the browser has a moment, and soon either way. */
const soon = (task: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(task, { timeout: 250 }) : setTimeout(task, 30));

export function landingStage(el: HTMLElement): Stage {
  const horizon = el.querySelector<HTMLElement>(".horizon")!;
  const band = el.querySelector<HTMLImageElement>(".horizon-band")!;
  const title = el.querySelector<HTMLElement>("h2")!;
  const text = el.querySelector<HTMLElement>(".galaxy-text")!;
  // The island around the buttons has no box of its own (display: contents): it is what is in it that moves.
  const cta = el.querySelector<HTMLElement>(".horizon-surface astro-island > div")!;

  // ---- The body: a dark disc, the image on it, and its edge lit from behind ----
  const globe = document.createElement("div");
  globe.className = "landing-globe";
  globe.setAttribute("aria-hidden", "true");
  // The whole body, past the image's sides: hides the stars behind it.
  const disc = plate("landing-disc", 1024, { x: 0.95, top: -0.02, bottom: 0.8 });
  // As dark as the image is between its arms, darker round the sides.
  const shade = disc.c.createLinearGradient(-RADIUS, 0, RADIUS, 0);
  for (const [at, tone] of [[0, 13], [0.22, 17], [0.4, 30], [0.6, 30], [0.78, 17], [1, 13]]) shade.addColorStop(at, `rgb(${tone},${tone},${tone})`);
  disc.c.fillStyle = shade;
  disc.c.beginPath();
  // A hair inside the edge: this plate is small, and its soft edge would show beside the image's.
  disc.c.arc(0, RADIUS, RADIUS - 0.004, 0, Math.PI * 2);
  disc.c.fill();
  // Two edges, one made to be seen small and one to be seen close: a line fit for landing would be
  // a third of a pixel from far off.
  const far = plate("landing-far", 1600, { x: 1.05, top: -0.2, bottom: 0.7 });
  edgeLight(far.c, [[-0.05, 0], [-0.016, 0.16], [-0.004, 0.85], [0.002, 1], [0.008, 0.42], [0.03, 0.15], [0.08, 0.05], [0.16, 0]], 0.86);
  const near = plate("landing-near", 2048, { x: 0.46, top: -0.12, bottom: 0.16 });
  edgeLight(near.c, [[-0.01, 0], [-0.0018, 0.25], [-0.0004, 0.95], [0.0006, 0.75], [0.0022, 0.28], [0.012, 0.14], [0.045, 0.05], [0.1, 0]], 0.44);
  globe.append(disc.canvas, band, near.canvas, far.canvas);
  horizon.prepend(globe);

  // The light behind the edge: under everything else in the layer, so the body covers its lower half.
  const dawn = glow("landing-dawn", 480, 300, (x, y) => 0.34 * Math.exp(-7 * Math.hypot(x, y)) + 0.1 * Math.exp(-4 * (x * x + y * y)));
  // A point of light too strong to look at, drawn out along the edge.
  const flare = glow("landing-flare", 800, 320, (x, y) => {
    const r = Math.hypot(x * 2.5, y); // round, in a box 2.5 times as wide as it is high
    return 1.6 * Math.exp(-150 * r * r) + 0.6 * Math.exp(-8 * r) + 0.8 * Math.exp(-Math.abs(y) * 55 - x * x * 6);
  });
  el.prepend(dawn.canvas);
  // Over the body, as light that strong spills across the edge it comes from.
  globe.after(flare.canvas);

  let crest = 0; // the horizon's place at rest, from the top of the layer
  let depth = 0; // and from the bottom
  let gap = 0; // how far under the headline that is
  let lift = 0; // how far down the headline starts, to be wholly behind the edge
  let looked = 0;
  let aside = 0; // how far to the right of it we first see the horizon
  let idle: boolean | null = null;
  let asked = false;

  return {
    measure(f) {
      // The layer is as high as the picture is laid out for, not as the screen is this instant.
      el.style.height = `${f.vh}px`;
      gap = globe.offsetTop + (globe.offsetWidth * CREST) / WIDTH;
      crest = horizon.offsetTop + gap;
      depth = f.vh - crest;
      lift = title.offsetHeight + gap + 44;
      looked = 0;
      // On a wide screen clear of the counter in the middle, across from the last build.
      aside = f.vw * (f.vw > f.vh ? 0.28 : 0.15);
    },

    draw(f) {
      // The image is big and lazy, the buttons wake when they are in view and the lights take a
      // while to paint: all are sent for while the last builds go by, so nothing arrives late or
      // costs a frame on the way down.
      if (!asked && f.y > from - 3) {
        asked = true;
        band.loading = "eager";
        band.decode().then(() => (looked = 0), () => {});
        soon(dawn.paint);
        soon(flare.paint);
      }
      const p = span(from, to, f.y);
      const off = p <= 0;
      if (off !== idle) {
        idle = off;
        el.classList.toggle("tx-idle", off); // the galaxy does not turn while nobody sees it
      }
      if (off) {
        looked = 0;
        if (f.y < from - 1.5) return away(el);
        put(el, "opacity", "0");
        put(el, "pointerEvents", "none");
        put(el, "transform", "none");
        return;
      }
      put(el, "opacity", "1");
      put(el, "transform", "none");
      put(el, "pointerEvents", p > 0.9 ? "auto" : "none");

      // ---- The camera: distance (long, soft braking), pitch (the horizon climbs) and bank ----
      const size = 1 / mix(FAR, 1, 1 - Math.pow(1 - p, 2.6));
      const up = climb(f.y);
      const bank = landingBank(f.y);
      const x = (bank / LAND_BANK) * aside;
      const down = depth * (1 - up); // how far under its place at rest the horizon is
      const roll = (bank * 180) / Math.PI;
      const R = `calc(var(--unit) * ${RADIUS})`;
      const turn = roll < -0.01 ? ` translate(0,${R}) rotate(${roll.toFixed(3)}deg) translate(0,calc(var(--unit) * ${-RADIUS}))` : "";
      const moving = p < 1 ? "transform, opacity" : "";
      put(globe, "willChange", moving);
      put(globe, "transform", p >= 1 ? "none" : `translate3d(${x.toFixed(2)}px,${down.toFixed(2)}px,0) scale(${size.toFixed(5)})${turn}`);
      const close = smooth(0.3, 0.85, size);
      const breath = 0.94 + 0.06 * Math.sin(f.time * 0.7);
      put(far.canvas, "opacity", (1 - close).toFixed(3));
      put(near.canvas, "opacity", (close * breath).toFixed(3));
      put(band, "opacity", mix(0.45, 1, smooth(0.15, 0.7, size)).toFixed(3));

      // ---- The light: breaks over the edge as we level out, then sinks to a glow behind it ----
      const rise = smooth(0.25, 0.45, p);
      const set = smooth(0.5, 0.95, p);
      const out = smooth(0.48, 0.68, p);
      const here = `${x.toFixed(2)}px,`;
      put(dawn.canvas, "transform", `translate3d(${here}${(crest + down).toFixed(2)}px,0) scale(${mix(0.35, 1, smooth(0.2, 0.75, p)).toFixed(4)})`);
      put(dawn.canvas, "opacity", (rise * mix(1, 0.5, set) * breath).toFixed(3));
      put(flare.canvas, "transform", `translate3d(${here}${down.toFixed(2)}px,0) scale(${(mix(0.15, 1, rise) * mix(1, 1.3, out)).toFixed(4)},${(mix(0.15, 1, rise) * mix(1, 0.35, out)).toFixed(4)})`);
      put(flare.canvas, "opacity", (rise * (1 - out)).toFixed(3));

      // ---- The headline comes up from behind the edge (the body is painted over it) ----
      const t = span(0.52, 0.87, p);
      const risen = 1 - Math.pow(1 - t, 3);
      put(title, "willChange", moving);
      put(title, "transform", p >= 1 ? "none" : `translate3d(${x.toFixed(2)}px,${(down + lift * (1 - risen)).toFixed(2)}px,0)`);
      put(title, "opacity", smooth(0, 0.12, t).toFixed(3));

      // ---- What is on the surface comes up with it, nearest last ----
      const ground = (node: HTMLElement, a: number, b: number, more: number) => {
        const k = smooth(a, b, p);
        put(node, "willChange", moving);
        put(node, "transform", p >= 1 ? "none" : `translate3d(0,${(down + more * (1 - k)).toFixed(2)}px,0)`);
        put(node, "opacity", k.toFixed(3));
      };
      ground(text, 0.62, 0.9, f.vh * 0.12);
      ground(cta, 0.7, 0.98, f.vh * 0.2);

      // The buttons' glass keeps the picture it took, and does not see that all behind it moves: it
      // is asked to look again a few times on the way up, on landing, and once more at rest.
      const look = p < 0.72 ? 0 : p < 1 ? 1 + Math.floor((p - 0.72) / 0.07) : Math.abs(f.v) > 0.02 ? 5 : 6;
      if (look !== looked) {
        looked = look;
        if (look) window.dispatchEvent(new Event("glass-repaint"));
      }
    },

    focus: () => PLAN.total,
  };
}
