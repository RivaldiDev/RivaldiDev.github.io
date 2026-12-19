/**
 * Hero black hole as a brightness field, measured off the reference painting.
 *
 * Units: R = inner radius of the upper lensed arch. Origin = centre of that arch,
 * x to the right, y down (screen orientation, not tilted). Only the accretion disk
 * is tilted; the arches stay upright like in the reference.
 *
 * Layers, back to front: outer halo, upper arch, lower arch, side flares, then the
 * disk, which is opaque across its band and covers the bottom of the shadow.
 * The shadow itself has no emission, so the page's starfield shows through it.
 */

/** Disk centreline: rises to the right (~7.7 degrees). */
const DISK_Y0 = 0.37;
const DISK_SLOPE = -0.134;

/** Upper arch: inner circle r=1, outer ellipse (wider on the left, as in the reference). */
const ARCH_RY_OUT = 1.82;
const ARCH_RX_OUT_L = 1.82;
const ARCH_RX_OUT_R = 1.75;
/** The legs flare outward where they meet the disk (bell shape, not a plain ring). */
const ARCH_FLARE_L = 1.05;
const ARCH_FLARE_R = 0.7;

/** Lower arch: elliptical annulus under the disk, dimmer and thinner, no white. */
const LOW_CX = 0.15;
const LOW_CY = 0.39;
const LOW_RX_IN = 1.04;
const LOW_RY_IN = 0.7;
const LOW_RX_OUT = 1.46;
const LOW_RY_OUT = 1.24;

/** Bounding box of everything the field can light, in R units. */
export const HOLE_BOUNDS = { left: -4.9, right: 3.6, top: -2.4, bottom: 2.05 };

/** Sparkle glints on the disk and arch, in R units (positions read off the reference). */
export const HOLE_SPARKLES: ReadonlyArray<{ x: number; y: number; s: number }> = [
  { x: -2.23, y: 0.4, s: 1 },
  { x: -1.36, y: 0.34, s: 0.85 },
  { x: -1.34, y: -0.66, s: 0.7 },
  { x: 0.9, y: 0.27, s: 0.8 },
  { x: 2.04, y: -0.2, s: 0.95 },
];

export function diskCenterY(x: number): number {
  return DISK_Y0 + DISK_SLOPE * x;
}

export function diskHalfThickness(x: number): number {
  const base = 0.27 + 0.08 * Math.exp(-(((x + 1.9) / 1.1) ** 2));
  if (x >= -2.0) return base;
  const k = 1 - (-2.0 - x) / 2.6;
  return k <= 0 ? 0 : base * Math.pow(k, 0.9);
}

function hash2(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth(a: number, b: number, v: number): number {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function vnoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Fine concentric filaments: high frequency across the band, slow along it. */
function filaments(rad: number, ang: number): number {
  return (
    vnoise(rad * 34, ang * 1.1 + 3.7) * 0.5 +
    vnoise(rad * 86, ang * 2.6 + 11.3) * 0.32 +
    vnoise(rad * 190, ang * 5.5 + 27.1) * 0.18
  );
}

function ellipseRadius(cos: number, sin: number, rx: number, ry: number): number {
  return 1 / Math.sqrt((cos * cos) / (rx * rx) + (sin * sin) / (ry * ry));
}

const screen = (a: number, b: number) => 1 - (1 - a) * (1 - b);

/**
 * Brightness at (x, y) in R units; 0 = nothing, ~1 = white-hot.
 * gx/gy are integer pixel coordinates used only for film grain.
 */
export function holeField(x: number, y: number, gx: number, gy: number): number {
  const yd = diskCenterY(x);
  let back = 0;

  // Upper lensed arch + its outer halo
  const d = Math.hypot(x, y);
  if (d > 0.95 && d < 2.9 && y < yd + 0.3) {
    const cos = x / d;
    const sin = y / d;
    const flare = smooth(-0.9, 0.45, y);
    const rxo = x < 0 ? ARCH_RX_OUT_L + ARCH_FLARE_L * flare : ARCH_RX_OUT_R + ARCH_FLARE_R * flare;
    const rout = ellipseRadius(cos, sin, rxo, ARCH_RY_OUT);
    const u = (d - 1) / (rout - 1);
    const under = 1 - smooth(yd - 0.05, yd + 0.22, y);
    if (u < 1.05) {
      // Seam of atan2 lies straight down (x=0, y>0), which the disk and shadow hide.
      const phi = Math.atan2(x, -y);
      const rise = smooth(0.0, 0.12, u);
      // The feet run white across most of their width; the crown fades to crimson.
      const foot = smooth(-0.5, 0.35, y) * (x < 0 ? 1 : 0.75);
      const fall = 1 - (0.85 - 0.45 * foot) * smooth(0.2, 0.95, u);
      const edge = 1 - smooth(0.9, 1.0, u);
      // Legs run white-hot, the crown is orange.
      const gain = (0.55 + 0.42 * Math.pow(Math.abs(cos), 1.5)) * (1 + 0.25 * foot);
      // Lanes follow the flared band, so they bend into the disk at the feet.
      const f = filaments(1 + u * 0.75, phi);
      back = clamp01(rise * fall * edge * gain * (0.15 + 1.7 * f)) * under;
    }
    if (u > 0.85) {
      const e = (d - rout) / 0.35;
      back = screen(back, 0.1 * Math.exp(-e * e * 1.6) * under);
    }
  }

  // Lower arch (the underside of the disk, lensed below the shadow)
  if (y > yd - 0.15) {
    const lx = x - LOW_CX;
    const ly = y - LOW_CY;
    const dl = Math.hypot(lx, ly);
    if (dl > 0.55 && dl < 2.3) {
      const cos = lx / dl;
      const sin = ly / dl;
      const rin = ellipseRadius(cos, sin, LOW_RX_IN, LOW_RY_IN);
      const rout = ellipseRadius(cos, sin, LOW_RX_OUT, LOW_RY_OUT);
      const u = (dl - rin) / (rout - rin);
      const below = smooth(yd - 0.12, yd + 0.04, y);
      if (u > -0.05 && u < 1.05) {
        const phi = Math.atan2(lx, ly);
        const band = Math.pow(Math.sin(Math.PI * clamp01(u)), 0.85);
        const f = filaments(dl * 1.1, phi);
        back = screen(back, clamp01(band * 0.36 * (0.3 + 1.4 * f)) * below);
      }
      if (u > 0.85) {
        const e = (dl - rout) / 0.42;
        back = screen(back, 0.08 * Math.exp(-e * e * 1.6) * below);
      }
    }
  }

  // Flares where the arch legs melt into the disk
  const fl = Math.exp(-(((x + 1.45) / 0.55) ** 2) - ((y - 0.16) / 0.3) ** 2) * 0.55;
  const fr = Math.exp(-(((x - 1.85) / 0.75) ** 2) - ((y + 0.12) / 0.27) ** 2) * 0.5;
  if (fl + fr > 0.01) back = screen(back, fl + fr);

  // Front accretion disk: a solid tapering lens, brightest on its centreline
  let I = back;
  const h = diskHalfThickness(x);
  if (h > 0.004) {
    const w = (y - yd) / h;
    const aw = Math.abs(w);
    const tip = smooth(-4.7, -3.0, x);
    const b =
      (0.78 + 0.3 * Math.exp(-(((x + 2.0) / 1.4) ** 2)) + 0.2 * Math.exp(-(((x - 2.0) / 1.0) ** 2))) *
      (0.3 + 0.7 * tip);
    if (aw < 1.15) {
      const core = Math.pow(clamp01(1 - w * w), 0.55);
      const streak =
        1.0 +
        0.55 * (vnoise(x * 1.3 + 7.1, w * 5.5) - 0.5) +
        0.3 * (vnoise(x * 3.4 + 1.7, w * 14) - 0.5);
      const rim = 0.34 * Math.exp(-(((w - 0.95) / 0.07) ** 2));
      const diskI = Math.max(clamp01(b * core * streak), rim * (0.4 + 0.6 * tip));
      // Hard lower rim, softer upper edge
      const alpha = w > 0 ? 1 - smooth(1.0, 1.1, w) : 1 - smooth(0.85, 1.15, -w);
      I = diskI * alpha + back * (1 - alpha);
    }
    if (aw > 0.9) {
      const e = (aw - 1) / (w < 0 ? 0.9 : 0.5);
      I = screen(I, (w < 0 ? 0.24 : 0.12) * b * Math.exp(-e * e));
    }
  }

  if (I > 0.02) I += (hash2(gx, gy) - 0.5) * 0.07 * smooth(0.04, 0.3, I);
  return I;
}

/** Brightness ramp in Quiet Silver: near-black -> grey -> silver -> white. */
const RAMP_STOPS: Array<[number, number, number, number]> = [
  [0.0, 9, 9, 12],
  [0.08, 24, 24, 27],
  [0.18, 45, 45, 48],
  [0.3, 75, 75, 78],
  [0.42, 102, 102, 105],
  [0.54, 141, 141, 144],
  [0.66, 174, 174, 177],
  [0.78, 210, 210, 213],
  [0.88, 233, 233, 236],
  [1.0, 249, 249, 252],
];

export const RAMP_LUT: Uint8ClampedArray = (() => {
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let k = 0;
    while (k < RAMP_STOPS.length - 2 && t > RAMP_STOPS[k + 1][0]) k++;
    const [t0, r0, g0, b0] = RAMP_STOPS[k];
    const [t1, r1, g1, b1] = RAMP_STOPS[k + 1];
    const f = clamp01((t - t0) / (t1 - t0));
    lut[i * 3] = r0 + (r1 - r0) * f;
    lut[i * 3 + 1] = g0 + (g1 - g0) * f;
    lut[i * 3 + 2] = b0 + (b1 - b0) * f;
  }
  return lut;
})();

/** Opacity for a brightness value: faint values blend into the page background. */
export function holeAlpha(I: number): number {
  return smooth(0.0, 0.24, I);
}
