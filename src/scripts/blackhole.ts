/**
 * Unified full-page deep-space & Gargantua dot-matrix renderer
 * Inspired by ascii.rest/cloud-sea: circular dots only (" ·•●"),
 * 4x4 Bayer ordered dithering, pre-rendered sprite atlas, zero dependencies.
 *
 * Hero: massive right-side layered black hole tilted UP-right (+0.16 rad)
 *       with back upper lensed dome, back lower arch, pitch-black event horizon,
 *       sweeping foreground elliptical accretion disk, 3 tiny orbiting planets,
 *       and a distant spiral galaxy in the upper-left void.
 * Below Hero: calm, low-contrast deep-space galaxy starfield, subtle indigo
 *       Milky Way dust band, periodic shooting stars, ringed Saturn planet,
 *       and quiet crescent planet in the outer margins.
 */

const PALETTE = [
  "#040407", // 0  void
  // Low-contrast deep space / Milky Way indigo-slate (1..5)
  "#0d1322", // 1  deep indigo dust
  "#151d33", // 2  faint galaxy haze
  "#222b45", // 3  muted nebula slate
  "#384364", // 4  soft silver-indigo
  "#7b89ad", // 5  cool starlight
  // Fiery Gargantua layered plasma (6..15)
  "#4a0f06", // 6  outer crimson
  "#7a1a0a", // 7  deep magma
  "#b02d0f", // 8  bright scarlet-orange
  "#dc5014", // 9  fiery orange
  "#f27c1f", // 10 vivid tangerine
  "#faa93b", // 11 molten amber
  "#ffd275", // 12 bright gold
  "#ffebb0", // 13 pale incandescent
  "#fff7dc", // 14 near-white core
  "#ffffff", // 15 white-hot flare
  // Muted celestial planet tones (16..17)
  "#5a4439", // 16 warm dusky umber
  "#8c745f", // 17 pale ochre stone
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

export function initCosmicDots(canvas: HTMLCanvasElement): () => void {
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

  const drawHeroBlackHole = (cx: number, cy: number, R: number, time: number) => {
    // Tilt UP-right / DOWN-left (+) so y=0 => dy0 = -dx0*sin(+0.16), matching uploaded reference!
    const angle = 0.16;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Massive horizontal foreground accretion disk span
    const diskRx = R * 3.75;
    const diskRy = R * 0.54;

    // Soft glowing radial nebula halo behind black hole (keeps dot edges silky)
    const glow = ctx.createRadialGradient(cx, cy, R * 0.75, cx, cy, R * 3.1);
    glow.addColorStop(0, "rgba(4, 4, 7, 0.96)");
    glow.addColorStop(0.32, "rgba(180, 62, 16, 0.18)");
    glow.addColorStop(0.62, "rgba(38, 46, 74, 0.09)");
    glow.addColorStop(1, "rgba(4, 4, 7, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, Math.max(0, cy - R * 3.1), width, R * 6.2);

    const xMin = Math.max(0, Math.floor((cx - diskRx * 1.05) / cell));
    const xMax = Math.min(cols - 1, Math.ceil((cx + diskRx * 1.05) / cell));
    const yMin = Math.max(0, Math.floor((cy - R * 2.35) / cell));
    const yMax = Math.min(rows - 1, Math.ceil((cy + R * 2.1) / cell));

    for (let gy = yMin; gy <= yMax; gy++) {
      const py = (gy + 0.5) * cell;
      const dy0 = py - cy;
      const by = (gy & 3) * 4;

      for (let gx = xMin; gx <= xMax; gx++) {
        const px = (gx + 0.5) * cell;
        const dx0 = px - cx;

        // Rotate into black-hole frame (y axis slightly tilted UP-right: subtract sinA for x)
        const x = dx0 * cosA - dy0 * sinA;
        const y = dx0 * sinA + dy0 * cosA;
        const r = Math.hypot(x, y);
        const theta = Math.atan2(y, x);

        // Soft fade on the far left wing so text on the left column stays razor crisp
        const leftProtect = width >= 1024 ? smooth(width * 0.24, width * 0.48, px) : 1;
        if (leftProtect <= 0.01) continue;

        let val = 0;

        // LAYER 1 & 2: Back Upper Lensed Dome (r = 0.99R .. 2.18R) & Lower Under-Arch (r = 0.99R .. 1.88R)
        const inUpper = y < R * 0.22 && r >= R * 0.96 && r < R * 2.2;
        const inLower = y >= R * 0.1 && r >= R * 0.96 && r < R * 1.9;
        if (inUpper || inLower) {
          const maxSpan = inUpper ? 1.2 : 0.88;
          const dist = (r - R) / R; // 0 at photon rim -> maxSpan at outer edge
          if (dist >= -0.02 && dist < maxSpan) {
            const norm = clamp01(dist / maxSpan);
            // Rich concentric plasma striations matching the uploaded artwork
            const s1 = Math.sin(dist * 36 - time * 1.1 + theta * 2) * 0.5 + 0.5;
            const s2 = Math.sin(dist * 72 + theta * 5 - time * 1.8) * 0.5 + 0.5;
            const striations = 0.52 + 0.32 * s1 + 0.16 * s2;

            // Inner white-gold lip falling smoothly to deep fiery crimson at outer dome edge
            const radialProfile = (1 - Math.pow(norm, 1.3)) * (inUpper ? 1.0 : 0.88);
            const innerFlare = Math.exp(-Math.pow(dist / 0.13, 1.7)) * 0.65;
            val = Math.max(val, (radialProfile * striations + innerFlare));
          }
        }

        // LAYER 3: Pitch-black event horizon circle occludes back arches
        if (r < R * 0.96) {
          val = 0;
        }

        // LAYER 4: Foreground Sweeping Elliptical Accretion Disk (rendered ON TOP of horizon & arches!)
        // Shifted slightly down (+0.1R) so it hugs cleanly in front of the black hole waist
        const dyDisk = y - R * 0.08;
        const diskNorm = Math.hypot(x / diskRx, dyDisk / diskRy);
        // Only the front half (dyDisk >= -0.14R) crosses in front of the black hole shadow
        const crossesFront = dyDisk >= -R * 0.14 || r >= R * 0.99;

        if (diskNorm >= 0.14 && diskNorm <= 1.02 && crossesFront) {
          // Taper band smoothly at inner horizon limb and far elliptical wings
          const bandProfile = Math.exp(-Math.pow((diskNorm - 0.5) / 0.36, 2.2));
          const inCut = smooth(0.16, 0.25, diskNorm);
          const outCut = 1 - smooth(0.84, 1.02, diskNorm);
          // Fine Keplerian concentric lanes sweeping around the oval
          const laneAngle = Math.atan2(dyDisk / diskRy, x / diskRx);
          const lane1 = Math.sin(diskNorm * 46 - time * 1.65) * 0.5 + 0.5;
          const lane2 = Math.sin(diskNorm * 88 + laneAngle * 2 - time * 2.2) * 0.5 + 0.5;
          const laneTexture = 0.44 + 0.36 * lane1 + 0.2 * lane2;

          // Bright incandescent flares on BOTH inner left and inner right limbs (just like uploaded art!)
          const leftFlare = Math.exp(-Math.pow((x + R * 1.18) / (R * 0.65), 2) - Math.pow(dyDisk / (R * 0.34), 2)) * 0.85;
          const rightFlare = Math.exp(-Math.pow((x - R * 1.24) / (R * 0.72), 2) - Math.pow(dyDisk / (R * 0.36), 2)) * 0.95;

          const diskVal = Math.max(
            bandProfile * inCut * outCut * laneTexture * 1.05,
            leftFlare + rightFlare
          );

          // Keep a crisp thin glowing white-gold edge right along the foreground crossing lane
          if (r < R * 0.96) {
            const frontMask = smooth(-R * 0.14, R * 0.04, dyDisk);
            val = Math.max(val, diskVal * frontMask * 1.08);
          } else {
            val = Math.max(val, diskVal);
          }
        }

        // Sharp incandescent inner photon ring
        const photon = Math.abs(r - R * 0.99) / (R * 0.055);
        if (photon < 1.5 && r >= R * 0.93) {
          val = Math.max(val, Math.exp(-photon * photon * 1.5) * 1.12);
        }

        val *= leftProtect;
        if (val < 0.055) continue;

        const dith = clamp01(val + BAYER[by + (gx & 3)] * 0.14);
        if (dith < 0.08) continue;

        const rad = dith > 0.66 ? 3 : dith > 0.32 ? 2 : 1;
        // Map smoothly across rich Gargantua fiery crimson -> orange -> amber -> gold -> white-hot (indices 6..15)
        const col = Math.min(15, Math.max(6, Math.floor(6 + dith * 9.8)));
        stamp(col, rad, gx, gy);
      }
    }

    // 3 tiny shaded orbiting planets perched along the foreground accretion ring (echoing reference image!)
    const orbitPlanets = [
      { ang: 2.38, pr: Math.max(8, R * 0.095), col: 16 },
      { ang: 1.98, pr: Math.max(5.5, R * 0.068), col: 17 },
      { ang: 0.72, pr: Math.max(4.5, R * 0.052), col: 11 },
    ];
    for (const p of orbitPlanets) {
      const lx = Math.cos(p.ang) * (R * 2.55);
      const ly = Math.sin(p.ang) * (R * 0.44) + R * 0.08;
      // Inverse of (x = dx*cosA - dy*sinA, y = dx*sinA + dy*cosA)
      const px = cx + lx * cosA + ly * sinA;
      const py = cy - lx * sinA + ly * cosA;
      if (px < -p.pr || px > width + p.pr) continue;
      ctx.fillStyle = "#080608";
      ctx.beginPath();
      ctx.arc(px, py, p.pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE[p.col];
      ctx.beginPath();
      ctx.arc(px - p.pr * 0.25, py - p.pr * 0.25, p.pr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const render = (time: number) => {
    if (!atlas) return;

    ctx.fillStyle = "#040407";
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

    // 6. Hero Monumental Right-Side Layered Gargantua Black Hole
    const isDesktop = width >= 1024;
    const cx = isDesktop ? width * 0.73 : width * 0.56;
    const baseCy = isDesktop ? height * 0.47 : height * 0.73;
    const cy = baseCy - scrollY * 0.78;
    const R = isDesktop
      ? Math.min(width * 0.165, height * 0.255)
      : Math.min(width * 0.24, height * 0.18);

    if (cy > -R * 2.6 && cy < height + R * 2.4) {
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
    if (document.hidden) return;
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
