/**
 * Full-page deep-space backdrop with the hero black hole.
 * Background: circular dots only (" ·•●"), 4x4 Bayer ordered dithering,
 * pre-rendered sprite atlas, zero dependencies (after ascii.rest/cloud-sea).
 *
 * Hero: the black hole is normally drawn by the WebGL renderer (blackhole-gl.ts)
 *       on its own canvas. This canvas draws it only as a fallback (no WebGL2,
 *       lost context, or ?bh=paint / ?bh=dots): a hand-tuned brightness field
 *       (blackhole-field.ts) painted smooth, or sampled into the dot matrix.
 * Below Hero: calm, low-contrast deep-space galaxy starfield, subtle indigo
 *       Milky Way dust band, periodic shooting stars, ringed Saturn planet,
 *       and quiet crescent planet in the outer margins.
 */

import {
  HOLE_BOUNDS,
  HOLE_SPARKLES,
  RAMP_LUT,
  diskCenterY,
  diskHalfThickness,
  holeAlpha,
  holeField,
} from "./blackhole-field";

const PALETTE = [
  "#101010", // 0  void: the page ground (Quiet Silver)
  // Low-contrast deep space greys (1..5)
  "#131315", // 1  deep dust
  "#1d1d1f", // 2  faint haze
  "#2b2b2d", // 3  muted slate
  "#434345", // 4  soft graphite
  "#89898b", // 5  starlight
  // Black hole ramp in Quiet Silver greys (6..15)
  "#18181a", // 6  near-black
  "#2d2d2f", // 7  charcoal
  "#4b4b4d", // 8  graphite
  "#666668", // 9  dim grey
  "#8d8d8f", // 10 grey
  "#aeaeb0", // 11 silver (shared accent)
  "#d2d2d4", // 12 light silver
  "#e9e9eb", // 13 pale silver
  "#f4f4f6", // 14 near-white
  "#ffffff", // 15 white-hot
  // Planet tones (16..17)
  "#48484a", // 16 dark stone
  "#78787a", // 17 pale stone
];

const BAYER = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
].map((v) => v / 16 - 0.47);

const RADII = [0, 0.22, 0.34, 0.46];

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

function buildAtlas(cellPx: number): { atlas: HTMLCanvasElement; slot: number } {
  const slot = Math.ceil(cellPx);
  const atlas = document.createElement("canvas");
  atlas.width = PALETTE.length * slot;
  atlas.height = RADII.length * slot;
  const actx = atlas.getContext("2d");
  if (actx) {
    for (let c = 1; c < PALETTE.length; c++) {
      actx.fillStyle = PALETTE[c];
      for (let r = 1; r < RADII.length; r++) {
        const cx = c * slot + slot * 0.5;
        const cy = r * slot + slot * 0.5;
        actx.beginPath();
        actx.arc(cx, cy, slot * RADII[r], 0, Math.PI * 2);
        actx.fill();
      }
    }
  }
  return { atlas, slot };
}

interface Star {
  u: number;
  v: number;
  depth: number;
  phase: number;
  level: number;
  warm: boolean;
}

interface Meteor {
  period: number;
  offset: number;
  startU: number;
  startV: number;
  dx: number;
  dy: number;
  len: number;
}

export interface CosmicOptions {
  /** Draw the hero black hole on this canvas (false when the WebGL renderer owns it). */
  drawHole: boolean;
}

export function initCosmicDots(
  canvas: HTMLCanvasElement,
  opts: CosmicOptions = { drawHole: true },
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  let width = 0;
  let height = 0;
  let cols = 0;
  let rows = 0;
  let cell = 5.5;
  let dpr = 1;
  let atlas: HTMLCanvasElement | null = null;
  let slot = 6;
  let raf = 0;
  let lastFrame = 0;
  let t = 0;
  let scrollY = window.scrollY || 0;

  // 160 crisp multi-depth stars across the full cosmos
  const stars: Star[] = [];
  for (let i = 0; i < 160; i++) {
    stars.push({
      u: hash2(i, 13),
      v: hash2(i, 41),
      depth: 0.08 + (i % 4) * 0.045,
      phase: hash2(i, 79) * Math.PI * 2,
      level: 0.25 + hash2(i, 103) * 0.75,
      warm: hash2(i, 151) > 0.78,
    });
  }

  // 3 staggered periodic shooting stars across the deep-space background
  const meteors: Meteor[] = [
    { period: 6.5, offset: 0.8, startU: 0.86, startV: 0.14, dx: -0.34, dy: 0.19, len: 120 },
    { period: 9.2, offset: 4.1, startU: 0.62, startV: 0.06, dx: -0.28, dy: 0.22, len: 95 },
    { period: 11.5, offset: 7.4, startU: 0.94, startV: 0.42, dx: -0.3, dy: 0.14, len: 105 },
  ];

  const resize = () => {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Finer grid on desktop so concentric black-hole plasma striations look razor detailed
    cell = width >= 1200 ? 5.5 : width >= 768 ? 6 : 6;
    cols = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);

    hole = null;
    holeJob = null;
    const built = buildAtlas(cell * dpr);
    atlas = built.atlas;
    slot = built.slot;
  };

  const stamp = (colorIdx: number, radiusIdx: number, gx: number, gy: number) => {
    if (!atlas) return;
    ctx.drawImage(atlas, colorIdx * slot, radiusIdx * slot, slot, slot, gx * cell, gy * cell, cell, cell);
  };

  const drawDistantGalaxy = (gx0: number, gy0: number, rx: number, ry: number, tilt: number, time: number) => {
    const cosG = Math.cos(tilt);
    const sinG = Math.sin(tilt);
    const xMin = Math.max(0, Math.floor((gx0 - rx * 1.4) / cell));
    const xMax = Math.min(cols - 1, Math.ceil((gx0 + rx * 1.4) / cell));
    const yMin = Math.max(0, Math.floor((gy0 - rx * 1.1) / cell));
    const yMax = Math.min(rows - 1, Math.ceil((gy0 + rx * 1.1) / cell));

    for (let gy = yMin; gy <= yMax; gy++) {
      const dy0 = (gy + 0.5) * cell - gy0;
      const by = (gy & 3) * 4;
      for (let gx = xMin; gx <= xMax; gx++) {
        const dx0 = (gx + 0.5) * cell - gx0;
        const x = dx0 * cosG + dy0 * sinG;
        const y = -dx0 * sinG + dy0 * cosG;
        const rr = Math.hypot(x / rx, y / ry);
        if (rr > 1.2) continue;
        const ang = Math.atan2(y / ry, x / rx);
        const arms = Math.sin(ang * 2 - rr * 7.5 + time * 0.2) * 0.5 + 0.5;
        const core = Math.exp(-rr * rr * 14);
        const disk = (1 - smooth(0.15, 1.1, rr)) * (0.25 + 0.75 * arms) * 0.52;
        const val = Math.max(core * 0.9, disk);
        const d = val + BAYER[by + (gx & 3)] * 0.14;
        if (d < 0.14) continue;
        const rad = d > 0.62 ? 2 : 1;
        const col = core > 0.45 ? 11 : d > 0.42 ? 8 : 6;
        stamp(col, rad, gx, gy);
      }
    }
  };

  const drawRingedPlanet = (px0: number, py0: number, pr: number, alphaScale: number) => {
    const bound = pr * 2.45;
    if (py0 + bound < 0 || py0 - bound > height) return;
    const xMin = Math.max(0, Math.floor((px0 - bound) / cell));
    const xMax = Math.min(cols - 1, Math.ceil((px0 + bound) / cell));
    const yMin = Math.max(0, Math.floor((py0 - bound * 0.75) / cell));
    const yMax = Math.min(rows - 1, Math.ceil((py0 + bound * 0.75) / cell));
    const cosR = Math.cos(-0.28);
    const sinR = Math.sin(-0.28);

    for (let gy = yMin; gy <= yMax; gy++) {
      const dy0 = (gy + 0.5) * cell - py0;
      const by = (gy & 3) * 4;
      for (let gx = xMin; gx <= xMax; gx++) {
        const dx0 = (gx + 0.5) * cell - px0;
        const dSphere = Math.hypot(dx0, dy0);

        // Tilted ring plane
        const rx = dx0 * cosR - dy0 * sinR;
        const ry = dx0 * sinR + dy0 * cosR;
        const rRing = Math.hypot(rx, ry * 3.8);
        const inRing = rRing > pr * 1.38 && rRing < pr * 2.25;
        const ringFront = ry > 0;

        let val = 0;
        let col = 4;

        if (dSphere < pr && !(inRing && ringFront)) {
          const nz = Math.sqrt(Math.max(0, 1 - (dSphere / pr) ** 2));
          const nx = dx0 / pr;
          const ny = dy0 / pr;
          // Soft crescent lighting from upper-left
          const lit = clamp01(nx * -0.58 + ny * -0.45 + nz * 0.62);
          const band = 0.84 + 0.16 * Math.sin(ry * 0.25);
          val = lit * band * 0.72 * alphaScale;
          col = lit > 0.52 ? 17 : lit > 0.25 ? 16 : 2;
        } else if (inRing && (ringFront || dSphere >= pr)) {
          const gap = Math.abs(rRing - pr * 1.8) < pr * 0.06 ? 0.25 : 1;
          const ringFade = 1 - Math.abs(rRing - pr * 1.82) / (pr * 0.48);
          val = ringFade * gap * 0.46 * alphaScale;
          col = val > 0.24 ? 17 : 4;
        }

        const dith = val + BAYER[by + (gx & 3)] * 0.12;
        if (dith < 0.1) continue;
        stamp(col, dith > 0.42 ? 2 : 1, gx, gy);
      }
    }
  };

  const drawCrescentPlanet = (px0: number, py0: number, pr: number, alphaScale: number) => {
    if (py0 + pr < 0 || py0 - pr > height) return;
    const xMin = Math.max(0, Math.floor((px0 - pr) / cell));
    const xMax = Math.min(cols - 1, Math.ceil((px0 + pr) / cell));
    const yMin = Math.max(0, Math.floor((py0 - pr) / cell));
    const yMax = Math.min(rows - 1, Math.ceil((py0 + pr) / cell));

    for (let gy = yMin; gy <= yMax; gy++) {
      const dy0 = (gy + 0.5) * cell - py0;
      const by = (gy & 3) * 4;
      for (let gx = xMin; gx <= xMax; gx++) {
        const dx0 = (gx + 0.5) * cell - px0;
        const d = Math.hypot(dx0, dy0);
        if (d > pr) continue;
        const nz = Math.sqrt(Math.max(0, 1 - (d / pr) ** 2));
        const lit = clamp01((dx0 / pr) * 0.65 + (dy0 / pr) * -0.45 + nz * 0.42);
        const val = Math.pow(lit, 1.35) * 0.62 * alphaScale;
        const dith = val + BAYER[by + (gx & 3)] * 0.12;
        if (dith < 0.09) continue;
        stamp(dith > 0.36 ? 5 : 4, dith > 0.4 ? 2 : 1, gx, gy);
      }
    }
  };

  // Hero black hole. "smooth" paints the measured field into an offscreen image once
  // per resize; "dots" (?bh=dots) samples the same field into the site's dot matrix.
  const holeMode: "smooth" | "dots" =
    new URLSearchParams(window.location.search).get("bh") === "dots" ? "dots" : "smooth";
  let hole: { canvas: HTMLCanvasElement; x: number; top: number; w: number; h: number; born: number } | null =
    null;

  // Keep the left text column readable: the disk tip dims and fades out behind it.
  const leftProtectAt = (px: number) => (width >= 1024 ? smooth(width * 0.3, width * 0.52, px) : 1);

  // Painting the field costs a few hundred ms, so it is built a few columns at a
  // time across frames (all at once under reduced motion) and faded in when done.
  interface HoleJob {
    cx: number;
    R: number;
    scale: number;
    left: number;
    right: number;
    top: number;
    bottom: number;
    img: ImageData;
    col: number;
  }
  let holeJob: HoleJob | null = null;

  const startHoleJob = (cx: number, R: number): HoleJob | null => {
    const scale = Math.min(dpr, 1.25);
    const left = Math.max(-cx, HOLE_BOUNDS.left * R);
    const right = Math.min(width - cx, HOLE_BOUNDS.right * R);
    if (right <= left) return null;
    const top = HOLE_BOUNDS.top * R;
    const bottom = HOLE_BOUNDS.bottom * R;
    const w = Math.max(1, Math.ceil((right - left) * scale));
    const h = Math.max(1, Math.ceil((bottom - top) * scale));
    return { cx, R, scale, left, right, top, bottom, img: new ImageData(w, h), col: 0 };
  };

  const stepHoleJob = (job: HoleJob, budgetMs: number): boolean => {
    const { cx, R, scale, left, top, img } = job;
    const { width: w, height: h, data } = img;
    const t0 = performance.now();
    while (job.col < w) {
      const i = job.col++;
      const sx = left + (i + 0.5) / scale;
      const protect = leftProtectAt(cx + sx);
      if (protect > 0.01) {
        const x = sx / R;
        const dim = 0.25 + 0.75 * protect;
        for (let j = 0; j < h; j++) {
          const y = (top + (j + 0.5) / scale) / R;
          const I = holeField(x, y, i, j) * dim;
          if (I < 0.012) continue;
          const k = Math.min(255, Math.round(I * 255)) * 3;
          const o = (j * w + i) * 4;
          data[o] = RAMP_LUT[k];
          data[o + 1] = RAMP_LUT[k + 1];
          data[o + 2] = RAMP_LUT[k + 2];
          data[o + 3] = holeAlpha(I) * protect * 255;
        }
      }
      if ((i & 7) === 7 && performance.now() - t0 > budgetMs) return false;
    }
    return true;
  };

  const finishHoleJob = (job: HoleJob) => {
    const c = document.createElement("canvas");
    c.width = job.img.width;
    c.height = job.img.height;
    c.getContext("2d")?.putImageData(job.img, 0, 0);
    hole = {
      canvas: c,
      x: job.cx + job.left,
      top: job.top,
      w: job.right - job.left,
      h: job.bottom - job.top,
      born: performance.now(),
    };
  };

  const drawHoleDots = (cx: number, cy: number, R: number) => {
    const xMin = Math.max(0, Math.floor((cx + HOLE_BOUNDS.left * R) / cell));
    const xMax = Math.min(cols - 1, Math.ceil((cx + HOLE_BOUNDS.right * R) / cell));
    const yMin = Math.max(0, Math.floor((cy + HOLE_BOUNDS.top * R) / cell));
    const yMax = Math.min(rows - 1, Math.ceil((cy + HOLE_BOUNDS.bottom * R) / cell));
    for (let gy = yMin; gy <= yMax; gy++) {
      const y = ((gy + 0.5) * cell - cy) / R;
      const by = (gy & 3) * 4;
      for (let gx = xMin; gx <= xMax; gx++) {
        const px = (gx + 0.5) * cell;
        const protect = leftProtectAt(px);
        if (protect <= 0.01) continue;
        const I = holeField((px - cx) / R, y, gx, gy) * protect;
        if (I < 0.05) continue;
        const dith = clamp01(I + BAYER[by + (gx & 3)] * 0.14);
        if (dith < 0.08) continue;
        const rad = dith > 0.66 ? 3 : dith > 0.32 ? 2 : 1;
        const col = Math.min(15, Math.max(6, Math.floor(6 + dith * 9.8)));
        stamp(col, rad, gx, gy);
      }
    }
  };

  const drawHeroBlackHole = (cx: number, cy: number, R: number, time: number) => {
    // Faint silver haze behind the hole, along the disk
    ctx.save();
    ctx.translate(cx - R * 0.6, cy + R * 0.25);
    ctx.rotate(-0.16);
    ctx.scale(1, 0.32);
    const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 4.2);
    haze.addColorStop(0, "rgba(81, 81, 81, 0.28)");
    haze.addColorStop(0.5, "rgba(55, 55, 55, 0.09)");
    haze.addColorStop(1, "rgba(29, 29, 29, 0)");
    ctx.fillStyle = haze;
    ctx.fillRect(-R * 4.2, -R * 4.2, R * 8.4, R * 8.4);
    ctx.restore();

    if (holeMode === "dots") {
      drawHoleDots(cx, cy, R);
    } else {
      if (!hole && !holeJob) holeJob = startHoleJob(cx, R);
      if (holeJob && stepHoleJob(holeJob, reduced ? Infinity : 22)) {
        finishHoleJob(holeJob);
        holeJob = null;
      }
      if (hole) {
        ctx.globalAlpha = reduced ? 1 : Math.min(1, (performance.now() - hole.born) / 700);
        ctx.drawImage(hole.canvas, hole.x, cy + hole.top, hole.w, hole.h);
        ctx.globalAlpha = 1;
      }
    }

    // Twinkling glints on the disk and arch
    for (let k = 0; k < HOLE_SPARKLES.length; k++) {
      const s = HOLE_SPARKLES[k];
      const px = cx + s.x * R;
      const py = cy + s.y * R;
      const protect = leftProtectAt(px);
      if (protect < 0.15 || px > width + 10) continue;
      const tw = 0.65 + 0.35 * Math.sin(time * (1.3 + k * 0.37) + k * 1.7);
      const size = Math.max(4, R * 0.075 * s.s * tw);
      const g = ctx.createRadialGradient(px, py, 0, px, py, size);
      g.addColorStop(0, `rgba(255, 255, 255,${0.95 * protect})`);
      g.addColorStop(0.25, `rgba(246, 246, 246,${0.5 * protect})`);
      g.addColorStop(1, "rgba(223, 223, 223,0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - size, py - size, size * 2, size * 2);
      ctx.strokeStyle = `rgba(250, 250, 250,${0.45 * tw * protect})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - size * 1.7, py);
      ctx.lineTo(px + size * 1.7, py);
      ctx.moveTo(px, py - size * 1.1);
      ctx.lineTo(px, py + size * 1.1);
      ctx.stroke();
    }

    // Small planets riding just under the disk's lower rim
    const planets = [
      { x: -3.3, r: 0.05, col: 16 },
      { x: -0.3, r: 0.035, col: 16 },
      { x: 1.8, r: 0.07, col: 17 },
    ];
    for (const p of planets) {
      const px = cx + p.x * R;
      const py = cy + (diskCenterY(p.x) + diskHalfThickness(p.x) + 0.07) * R;
      const pr = Math.max(2.5, p.r * R);
      const protect = leftProtectAt(px);
      if (protect < 0.15 || px > width + pr) continue;
      ctx.globalAlpha = protect;
      ctx.fillStyle = "#0b0b0b";
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE[p.col];
      ctx.beginPath();
      ctx.arc(px - pr * 0.22, py - pr * 0.22, pr * 0.74, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  };
  const render = (time: number) => {
    if (!atlas) return;

    ctx.fillStyle = "#101010";
    ctx.fillRect(0, 0, width, height);

    // 1. Calm, very low-contrast Milky Way galaxy dust band across ALL sections
    const galaxyGridStep = 2; // Sample every 2nd cell for soft sparse non-distracting space texture
    for (let gy = 0; gy < rows; gy += galaxyGridStep) {
      const py = (gy + 0.5) * cell;
      const wy = py + scrollY * 0.24;
      const by = (gy & 3) * 4;
      for (let gx = 0; gx < cols; gx += galaxyGridStep) {
        const px = (gx + 0.5) * cell;
        const nx = px / width;
        // Diagonal subtle galaxy band meandering softly from upper-left to lower-right
        const bandCenter = 0.48 + 0.24 * Math.sin(wy * 0.0014 + 0.8);
        const distBand = Math.abs(nx - bandCenter);
        if (distBand > 0.46) continue;
        const band = Math.exp(-Math.pow(distBand / 0.24, 1.8));
        const dust = 0.5 + 0.5 * Math.sin(nx * 9.0 + wy * 0.009) * Math.cos(nx * 5.0 - wy * 0.006);
        const val = band * dust * 0.28; // Deliberately low contrast so content stays primary
        const d = val + BAYER[by + (gx & 3)] * 0.14;
        if (d < 0.13) continue;
        const col = d > 0.3 ? 3 : d > 0.2 ? 2 : 1;
        stamp(col, 1, gx, gy);
      }
    }

    // 2. Crisp multi-depth twinkling starfield
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = s.u * width;
      const rawSy = s.v * height * 2.4 - scrollY * s.depth;
      const sy = ((rawSy % height) + height) % height;
      const tw = 0.5 + 0.5 * Math.sin(time * (0.75 + (i % 5) * 0.18) + s.phase);
      const b = s.level * tw;
      if (b < 0.32) continue;
      const col = s.warm ? (b > 0.72 ? 13 : 11) : (b > 0.78 ? 14 : b > 0.52 ? 5 : 4);
      const rad = b > 0.86 ? 2 : 1;
      stamp(col, rad, Math.floor(sx / cell), Math.floor(sy / cell));
    }

    // 3. Distant spiral galaxy in far upper-left void (Hero)
    const spiralY = height * 0.2 - scrollY * 0.35;
    if (spiralY > -80 && width >= 900) {
      drawDistantGalaxy(width * 0.14, spiralY, 36, 15, -0.32, time);
    }

    // 4. Subtle celestial planets in quiet outer margins below the hero
    const saturnY = height * 1.18 - scrollY * 0.42;
    drawRingedPlanet(width * 0.9, saturnY, width >= 1024 ? 46 : 30, 0.75);

    const crescentY = height * 1.98 - scrollY * 0.36;
    drawCrescentPlanet(width * 0.1, crescentY, width >= 1024 ? 42 : 28, 0.65);

    // 5. Periodic shooting stars streaking diagonally across the cosmos
    for (const m of meteors) {
      const phase = ((time + m.offset) % m.period);
      if (phase > 0.85) continue;
      const p = phase / 0.85; // 0 -> 1 streak
      const headX = (m.startU + m.dx * p) * width;
      const headY = (m.startV + m.dy * p) * height;
      const fade = Math.sin(p * Math.PI);
      const steps = 16;
      const lenNorm = Math.hypot(m.dx, m.dy) || 1;
      const ux = -m.dx / lenNorm;
      const uy = -m.dy / lenNorm;
      for (let k = 0; k < steps; k++) {
        const frac = k / steps;
        const tx = headX + ux * m.len * frac;
        const ty = headY + uy * m.len * frac;
        const a = (1 - frac) * fade;
        if (a < 0.15) continue;
        const col = frac < 0.18 ? 15 : frac < 0.48 ? 13 : 5;
        const rad = frac < 0.12 ? 2 : 1;
        stamp(col, rad, Math.floor(tx / cell), Math.floor(ty / cell));
      }
    }

    // 6. Hero black hole, right of the copy
    const isDesktop = width >= 1024;
    const cx = isDesktop ? width * 0.7 : width * 0.56;
    const baseCy = isDesktop ? height * 0.5 : height * 0.73;
    const cy = baseCy - scrollY * 0.78;
    const R = isDesktop
      ? Math.min(width * 0.12, height * 0.2)
      : Math.min(width * 0.24, height * 0.18);

    if (opts.drawHole && cy > -R * HOLE_BOUNDS.bottom && cy < height - R * HOLE_BOUNDS.top) {
      drawHeroBlackHole(cx, cy, R, time);
    }
  };

  let scrollDirty = false;
  const onScroll = () => {
    scrollY = window.scrollY || 0;
    scrollDirty = true;
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    // The scroll tour fades it out for good on the way into the hole: nothing to paint then.
    if (document.hidden || canvas.style.opacity === "0") return;
    if (!scrollDirty && now - lastFrame < 50) return;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0.05;
    lastFrame = now;
    scrollDirty = false;
    t += dt;
    render(t);
  };

  resize();
  render(0);

  window.addEventListener("scroll", onScroll, { passive: true });
  let resizeTimer: number | undefined;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      render(t);
    }, 100);
  };
  window.addEventListener("resize", onResize, { passive: true });

  if (!reduced) {
    raf = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(resizeTimer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
  };
}
