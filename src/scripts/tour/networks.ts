import { PLAN, STOPS } from "./plan";
import { away, clamp01, mix, put, smooth, span, type Frame, type Stage } from "./types";

/**
 * The networks: eight worlds on two orbits round the heading, in real perspective.
 *
 * Lengths are px as seen at the heading's depth when the camera stands at its stop; depth is in
 * units of that distance, so a thing at depth w shows at 1 / w of its size, and as far from the
 * vanishing point (the middle of the screen) as 1 / w says. Flying is only making w smaller.
 */
const TURN = 96; // seconds for one orbit
const TABLE = 256;
/** How far off the system is when we drop out of lightspeed. */
const FAR = 46;
/** Depths at which a thing passing the camera begins to fade, and is gone. */
const PASS = [0.26, 0.07] as const;

export function networksStage(el: HTMLElement): Stage {
  const { arrive, rest, leave, gone } = PLAN.networks;
  const title = el.querySelector<HTMLElement>("h2")!;
  const orbits = el.querySelector<HTMLElement>(".tour-orbits")!;
  const lines = [...orbits.querySelectorAll<SVGCircleElement>("[data-orbit]")];
  const worlds = [...el.querySelectorAll<HTMLElement>(".tour-world")].map((world) => ({
    world,
    lit: world.querySelector<HTMLElement>(".tour-lit")!,
    logo: world.querySelector<HTMLElement>("img")!,
    name: world.querySelector<HTMLElement>(".tour-name")!,
  }));
  const COUNT = worlds.length;

  // The shape of the system, set in measure().
  let a = 1; // half its width
  let b = 1; // half its height
  let roll = 0; // its lean, radians
  let tilt = 0.28; // how much nearer its front is than its middle
  let gap = 0.1; // half the distance between the two orbits, as a share of their size
  let cx = 0; // its middle, from the vanishing point
  let cy = 0;
  let titleY = 0;
  let disc = 0; // a world's size when nearest: it is never drawn larger than that at the stop
  let size = 1; // so this is its scale at the heading's depth
  let titleW = 0;
  let titleH = 0;
  let rise = 0; // how far the camera climbs as it flies through: over the heading, under the far worlds
  /** Even steps along the orbit as seen on screen (longer in front) to the angle on it. */
  const angles = new Float32Array(TABLE + 1);

  const at = { x: 0, y: 0, z: 0 };
  /** A point of the system: angle t (a quarter turn is the front), r times the mean orbit. */
  const place = (t: number, r: number) => {
    const c = Math.cos(t) * a * r;
    const s = Math.sin(t) * b * r;
    at.x = c * Math.cos(roll) - s * Math.sin(roll);
    at.y = c * Math.sin(roll) + s * Math.cos(roll);
    at.z = -Math.sin(t) * r * tilt;
    return at;
  };
  const radius = (i: number) => 1 + (i % 2 ? -gap : gap);

  return {
    measure(f: Frame) {
      disc = worlds[0].world.offsetWidth;
      titleW = title.offsetWidth;
      titleH = title.offsetHeight;
      let nameW = 0;
      let foot = 0; // from a world's middle to the bottom of its name
      for (const { name } of worlds) {
        nameW = Math.max(nameW, name.offsetWidth);
        foot = Math.max(foot, name.offsetTop + name.offsetHeight - disc / 2);
      }
      const phone = Math.min(f.vw, f.vh) < 600;
      const tall = f.vh > f.vw;
      gap = phone ? 0.02 : tall ? 0.04 : 0.07;
      // As much depth as leaves the farthest logo 44 px across, and no more than looks right.
      const ratio = Math.min(1.85, Math.max(1.12, worlds[0].logo.offsetWidth / 46));
      tilt = (ratio - 1) / (ratio + 1) / (1 + gap);
      roll = tall ? 0.09 : phone ? -0.03 : -0.1;

      // The largest system that keeps every world, name and all, on screen and under the nav at
      // any point of its orbit.
      const edge = phone ? 6 : Math.max(20, f.vw * 0.025);
      const top = f.vh < 500 ? 80 : 92;
      const bottom = f.vh - (phone ? 8 : 24);
      size = 1 - tilt * (1 + gap);
      const half = (Math.max(disc, nameW) / 2) * size;
      a = f.vw / 3;
      b = f.vh / 4;
      cx = 0;
      cy = 0;
      for (let n = 0; n < 24; n++) {
        let [l, r, t, u] = [1e9, -1e9, 1e9, -1e9];
        for (let k = 0; k < 96; k++) {
          for (const ring of [1 - gap, 1 + gap]) {
            const p = place((k / 96) * Math.PI * 2, ring);
            const w = 1 + p.z;
            l = Math.min(l, (p.x + cx - half) / w);
            r = Math.max(r, (p.x + cx + half) / w);
            t = Math.min(t, (p.y + cy - (disc / 2) * size) / w);
            u = Math.max(u, (p.y + cy + foot * size) / w);
          }
        }
        a = Math.min(f.vh * 1.02, Math.max(60, a + (f.vw - edge * 2 - (r - l)) * 0.4));
        b = Math.min(a * 2.1, Math.max(50, b + (bottom - top - (u - t)) * 0.4));
        cx -= (l + r) * 0.4;
        cy += (top + bottom - f.vh - (t + u)) * 0.4;
      }
      // The heading stands in the middle of the hole that the near and far worlds leave round it.
      let over = -1e9;
      let under = 1e9;
      for (let k = 0; k < 192; k++) {
        for (const ring of [1 - gap, 1 + gap]) {
          const t = (k / 192) * Math.PI * 2;
          const p = place(t, ring);
          const w = 1 + p.z;
          if (Math.abs(p.x + cx) / w > titleW / 2 + (half / w) * 0.8) continue;
          if (Math.sin(t) < 0) over = Math.max(over, (p.y + cy + foot * size) / w);
          else under = Math.min(under, (p.y + cy - (disc / 2) * size) / w);
        }
      }
      titleY = (over + under) / 2;
      rise = titleY - mix(titleY, cy - b, 0.6);

      // Worlds keep an even distance for their size: walk the orbit, and note the angle at each step.
      const steps = 1024;
      const walked = new Float32Array(steps + 1);
      let px = 0;
      let py = 0;
      for (let k = 0; k <= steps; k++) {
        const p = place((k / steps) * Math.PI * 2, 1);
        const w = 1 + p.z;
        const x = (p.x + cx) / w;
        const y = (p.y + cy) / w;
        if (k) walked[k] = walked[k - 1] + Math.hypot(x - px, y - py) * w;
        px = x;
        py = y;
      }
      for (let i = 0, k = 0; i <= TABLE; i++) {
        const d = (walked[steps] * i) / TABLE;
        while (k < steps - 1 && walked[k + 1] < d) k++;
        angles[i] = ((k + clamp01((d - walked[k]) / (walked[k + 1] - walked[k]))) / steps) * Math.PI * 2;
      }

      lines.forEach((c) => c.setAttribute("r", String(100 * (1 + gap * Number(c.dataset.orbit)))));
      orbits.style.width = `${(a * 3).toFixed(1)}px`;
      orbits.style.height = `${(b * 3).toFixed(1)}px`;
      orbits.style.margin = `${(-b * 1.5).toFixed(1)}px 0 0 ${(-a * 1.5).toFixed(1)}px`;
    },

    draw(f) {
      if (f.y <= arrive || f.y >= gone) return away(el);
      put(el, "opacity", "1");
      put(el, "pointerEvents", "none"); // nothing here to press
      put(el, "transform", "none");

      // The camera's distance: braking hard out of lightspeed, creeping on at the stop, then
      // speeding up until the far side of the system is behind us.
      const inT = span(arrive, rest, f.y);
      const brake = (Math.exp(-7 * inT) - Math.exp(-7)) / (1 - Math.exp(-7));
      const outT = span(leave, gone, f.y);
      const d = 1 + 0.09 * (leave - f.y) + FAR * brake - (0.93 + tilt) * Math.pow(outT, 1.6);
      const cam = -rise * smooth(0.1, 0.85, outT);
      const light = smooth(0, 0.12, inT);
      const vx = f.vw / 2;
      const vy = f.vh / 2;
      const turn = f.time / TURN + 0.12 * (f.y - rest) - 0.35 * Math.pow(1 - inT, 3);

      for (let i = 0; i < COUNT; i++) {
        const { world, lit, logo, name } = worlds[i];
        const step = (((i / COUNT + turn) % 1) + 1) % 1 * TABLE;
        const k = Math.min(TABLE - 1, Math.floor(step));
        const p = place(mix(angles[k], angles[k + 1], step - k), radius(i));
        const w = d + p.z;
        const o = light * smooth(PASS[1], PASS[0], w);
        if (o <= 0.004) {
          away(world);
          put(lit, "willChange", "");
          continue;
        }
        const x = vx + (p.x + cx) / w - disc / 2;
        const y = vy + (p.y + cy - cam) / w - disc / 2;
        put(world, "willChange", "transform");
        put(world, "opacity", o.toFixed(3));
        put(world, "zIndex", String(Math.round(60 - p.z * 100)));
        put(world, "transform", `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(size / w).toFixed(4)})`);
        // Dimmer behind. The globe itself stays solid, so no star or line shows through it; in
        // steps, as each change paints the logo again.
        const dim = (least: number) => (Math.round(mix(least, 1, clamp01(0.5 - p.z / tilt / 2)) * 40) / 40).toFixed(3);
        put(logo, "opacity", dim(0.68));
        put(name, "opacity", dim(0.8)); // small as well, back there
        // A layer of its own: it turns all the time, and its light would be painted again each frame.
        put(lit, "willChange", "transform");
        put(lit, "transform", `rotate(${Math.atan2(-p.y, -p.x).toFixed(3)}rad)`);
      }

      const to = light * smooth(PASS[1], 0.34, d);
      if (to <= 0.004) away(title);
      else {
        // No willChange: the letters are drawn afresh at each size, sharp all the way past us.
        put(title, "opacity", to.toFixed(3));
        put(title, "zIndex", "60");
        put(title, "transform", `translate3d(${(vx - titleW / 2).toFixed(2)}px,${(vy + (titleY - cam) / d - titleH / 2).toFixed(2)}px,0) scale(${(1 / d).toFixed(4)})`);
      }

      // The orbits lie in the same space: the matrix is the projection above, for a flat drawing.
      const lo = smooth(0.1, 0.55, inT) * smooth(0.2, 0.55, d);
      if (lo <= 0.004) away(orbits);
      else {
        const c = Math.cos(roll);
        const s = Math.sin(roll);
        const wy = -tilt / b;
        const m = [c, s, 0, 0, -s + vx * wy, c + vy * wy, 0, wy, 0, 0, 1, 0, vx * d + cx, vy * d + cy - cam, 0, d];
        put(orbits, "willChange", "transform");
        put(orbits, "opacity", lo.toFixed(3));
        put(orbits, "transform", `matrix3d(${m.map((n) => +n.toFixed(7)).join(",")})`);
      }
    },
    focus: () => STOPS.networks,
  };
}
