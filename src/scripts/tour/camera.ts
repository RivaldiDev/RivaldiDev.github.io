import { BUILD_COUNT, PLAN } from "./plan";
import { mix, smooth, span } from "./types";

/**
 * How the camera turns, for the parts that share the picture with the sky: a bank or a tilt moves
 * everything in view alike, however far off, so the stages and the stars must read the same one.
 */
const { builds, landing } = PLAN;
const TAU = Math.PI * 2;
/** How much the flight lingers at each build (0 not at all, 1 a full stop). */
const LINGER = 0.62;
const END = BUILD_COUNT - 1;

/** How many builds along we are, slowing at each. The last one goes by more slowly, into the descent. */
export const buildsAlong = (y: number) => {
  const r = (y - builds.first) / builds.per;
  const u = r - (LINGER * Math.sin(TAU * r)) / TAU;
  return u > END ? END + Math.min(1, (u - END) * 0.72) : u;
};
/** The builds hang in groups, with a long gap after each: there the camera surges ahead. */
const GROUP = 5;
/** How many groups lie before build `i`. */
export const groupsBefore = (i: number) => Math.floor(Math.max(0, Math.min(END, i)) / GROUP);
/** The surge across the gap between two groups, 0 to 1 and back, by how many builds along we are. */
const surging = (u: number) => {
  const i = Math.floor(u);
  return i >= 0 && i < END && (i + 1) % GROUP === 0 ? Math.sin(Math.PI * (u - i)) ** 2 : 0;
};
export const surge = (y: number) => surging(buildsAlong(y));
/** Which side build `i` hangs on: -1 left, 1 right. Before the first, the middle. */
export const sideOf = (i: number) => (i < 0 ? 0 : i % 2 ? 1 : -1);
/** A value given for each build, eased from one to the next as we go. */
export const between = (u: number, of: (i: number) => number) => {
  const i = Math.floor(u);
  const t = u - i;
  return mix(of(i), of(i + 1), t * t * (3 - 2 * t));
};
/** The bank into each turn among the builds, radians clockwise. */
export const buildsBank = (y: number) => {
  const u = buildsAlong(y);
  return ((between(u + 0.08, sideOf) - between(u - 0.08, sideOf)) * 6 * (1 + 1.2 * surging(u)) * Math.PI) / 180;
};

/** The descent: its bank as it begins (radians clockwise), let out before the headline has risen. */
export const LAND_BANK = (-13 * Math.PI) / 180;
export const landingBank = (y: number) => LAND_BANK * (1 - smooth(0, 0.8, span(landing.from, landing.to, y)));
/** How far the horizon has climbed, 0 to 1. It is under way from the first moment it shows. */
const START = smooth(-0.14, 1, 0);
export const climb = (y: number) => (smooth(-0.14, 1, span(landing.from, landing.to, y)) - START) / (1 - START);
/** Looking down as we land: how far that lifts all there is in the sky, in screen heights. */
export const lookDown = (y: number) => 0.28 * climb(y);
