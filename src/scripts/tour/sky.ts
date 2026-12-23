import type { Sky, SkyState } from "./sky-gl";
import { buildsBank, landingBank, LAND_BANK, lookDown, surge } from "./camera";
import { holeAt } from "./dive";
import { PLAN } from "./plan";
import { clamp01, mix, previewOpen, smooth, span, type Stage } from "./types";

const { dive, jump, hop, networks, builds, landing } = PLAN;

/** The jump's own clock, 0 to 1, and the hop's: a quick pull away, then a longer settling. */
const jumping = (y: number) => span(jump.from, jump.to, y);
const hopping = (y: number) => smooth(hop.from, hop.from + 0.5, y) * (1 - smooth(hop.to - 0.65, hop.to + 0.1, y));
/** The drop towards the horizon, once the last build is by: a short surge, before the brakes. */
const dropping = (y: number) => smooth(builds.last + 0.05, builds.last + 0.3, y) * (1 - smooth(builds.last + 0.35, builds.last + 0.8, y));
/** Out of lightspeed: the lines fall back into points. */
const DROP = networks.arrive + 0.34;

/** The camera's speed along the flight, in star depths per screen of scroll. */
const speed = (y: number) => {
  const launch = 1.15 * smooth(0.05, 0.6, jumping(y)) * (1 - smooth(networks.arrive, networks.rest, y));
  const rest = 0.22 * smooth(networks.arrive, networks.rest, y) * (1 - smooth(networks.leave, hop.from + 0.3, y));
  const cruise = 0.42 - rest + 0.95 * hopping(y);
  return (cruise + launch) * (1 - 0.94 * smooth(landing.from, landing.to, y)) + 0.8 * dropping(y) + 1.6 * surge(y);
};

// How far that has taken it by each point of the scroll, worked out once.
const STEP = 1 / 48;
const flown = new Float32Array(Math.ceil(PLAN.total / STEP) + 2);
for (let i = 1; i < flown.length; i++) flown[i] = flown[i - 1] + speed((i - 0.5) * STEP) * STEP;
const travelAt = (y: number) => {
  const x = Math.max(0, Math.min(flown.length - 1.001, y / STEP));
  const i = Math.floor(x);
  return mix(flown[i], flown[i + 1], x - i);
};

/** Values on the scroll, eased from one to the next: [screens, value]. */
type Keys = readonly (readonly [number, number])[];
const along = (keys: Keys, y: number) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * smooth(keys[i - 1][0], keys[i][0], y);
  return v;
};

// Each part of the flight has its own sky: the band of dust crosses behind the networks, the hop
// banks it over to the other side, the builds pass under it while it sinks and turns back, and at
// the landing it lies level with the horizon.
// The sky's roll is counted the other way round from the page's (its y points up). What the builds
// and the landing do on top of these keys is in camera.ts.
const BANK: Keys = [[1.1, -0.95], [networks.arrive + 0.2, -0.44], [networks.leave, -0.36], [hop.to, 0.62], [landing.from, -LAND_BANK]];
const BAND_AT: Keys = [[1.5, 0.05], [networks.arrive, 0], [networks.leave, 0.04], [hop.to, 0.3], [builds.last, -0.3], [landing.to, -0.22]];
const BAND_WIDE: Keys = [[1.5, 0.24], [networks.arrive, 0.3], [networks.leave, 0.32], [hop.to, 0.24], [builds.last, 0.3], [landing.to, 0.36]];
const DUST: Keys = [
  [0.7, 0], [1, 0.2], [jump.from + 0.25, 0.2], [jump.from + 0.65, 0], // seen through the hole, then outrun
  [networks.arrive - 0.01, 0], [networks.arrive, 0.17], [networks.leave, 0.15], // behind the burst
  [hop.from + 0.5, 0.06], [hop.to + 0.3, 0.11], [builds.last, 0.1], [landing.to, 0.05],
];
const STARS: Keys = [[jump.from, 1.25], [networks.arrive, 1], [networks.rest, 0.7], [hop.from, 0.7], [hop.from + 0.5, 0.95], [hop.to + 0.3, 0.52], [landing.from, 0.55], [landing.to, 0.4]];

/** What the sky shows along the flight: stars in the hole's mouth, the jump, then cruising. */
export function skyStage(sky: Sky): Stage {
  const dots = document.getElementById("cosmic-dots");
  let dotsAt = "";
  const s: SkyState = {
    cover: 0, stars: 0, stretch: 0, run: 0, tunnel: 0, flash: 0, open: 0, travel: 0, drift: 0, bank: 0, pitch: 0, high: 1, mouth: 0, dust: 0, bandAt: 0, bandWide: 1,
  };
  const hole = { x: 0, y: 0, r: 0 };
  let fresh = true; // a new size empties the canvas
  return {
    measure() {
      fresh = true;
    },
    draw(f) {
      // An open preview covers it, and wants the graphics card for itself.
      if (previewOpen() && !fresh) return;
      fresh = false;
      const { y } = f;
      const j = jumping(y);
      const past = 1 - smooth(networks.arrive, DROP, y);
      const jumped = Math.pow(smooth(0.1, 0.62, j), 1.7) * past;
      const hopped = hopping(y);
      const cruise = smooth(networks.arrive, networks.rest, y) * (1 - smooth(landing.from, landing.to, y));

      const o = (1 - smooth(0.08, 0.3, y)).toFixed(2);
      if (dots && o !== dotsAt) dots.style.opacity = dotsAt = o;

      // Other stars show inside the hole before it closes round the camera: that is where it leads.
      const fall = span(dive.from, dive.to, y);
      s.mouth = 0;
      if (fall < 1 && fall > 0.66) {
        holeAt(fall, f.vw, f.vh, hole);
        s.mouth = hole.r;
      }
      s.cover = smooth(dive.to - 0.06, dive.to, y) * (y < networks.arrive + 0.6 ? 1 : 0);
      s.stars = smooth(0.68, 0.95, fall) * along(STARS, y);
      s.run = clamp01(jumped + 0.4 * hopped + 0.16 * dropping(y) + 0.42 * surge(y));
      s.stretch = clamp01(s.run + Math.min(0.13, Math.abs(f.v) * 0.03) * cruise);
      s.tunnel = smooth(0.42, 0.7, j) * (y < networks.arrive + 0.6 ? 1 : 0);
      s.flash = smooth(0.8, 0.98, j) * (1 - smooth(networks.arrive + 0.2, networks.arrive + 0.6, y));
      s.open = y < networks.arrive + 0.6 ? span(networks.arrive, networks.arrive + 0.6, y) : 0;
      s.travel = travelAt(y);
      s.drift = (0.016 + 0.6 * jumped * jumped) * (1 - smooth(landing.from, landing.to, y));
      s.bank = (y < landing.from ? along(BANK, y) : -landingBank(y)) - buildsBank(y);
      s.pitch = lookDown(y);
      s.high = f.vh;
      s.dust = along(DUST, y);
      s.bandAt = along(BAND_AT, y);
      s.bandWide = along(BAND_WIDE, y);
      sky.draw(s, f.time, f.dt);
    },
  };
}
