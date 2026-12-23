/**
 * The flight plan: where on the scroll each part of the tour happens, in screens of scroll
 * (1 = one screen height). Every stage reads its marks from here, so parts can be lengthened,
 * shortened or overlapped in one place.
 */
export const BUILD_COUNT = 15;
const PER_BUILD = 0.31;

const dive = { from: 0.08, to: 1.05 }; // the hero: over the disk and into the hole
const jump = { from: 0.95, to: 2.25 }; // inside: points, stretch, lightspeed, the burst
const networks = { arrive: 2.2, rest: 2.8, leave: 3.35, gone: 4.1 };
const hop = { from: 3.45, to: 4.4 }; // a short burst of speed between the two systems
const FIRST = 4.7;
const LAST = FIRST + PER_BUILD * (BUILD_COUNT - 1);
const builds = { arrive: 3.8, first: FIRST, per: PER_BUILD, last: LAST, gone: LAST + 0.55 }; // its title shows as the last worlds pass
const landing = { from: LAST - 0.25, to: LAST + 1.3 }; // the horizon shows beside the last build

export const PLAN = { dive, jump, networks, hop, builds, landing, total: landing.to + 0.15 };

export type StopId = "top" | "networks" | "projects" | "contact";
/** Where the nav (and links, and keyboard focus) take you. */
export const STOPS: Record<StopId, number> = {
  top: 0,
  networks: (networks.rest + networks.leave) / 2,
  projects: builds.first,
  contact: PLAN.total,
};
