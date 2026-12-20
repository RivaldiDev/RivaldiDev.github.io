/**
 * The home page's loading screen. Inlined into <head> (Layout.astro), so it paints before any
 * bundle arrives.
 *
 * Only the logo: particles drift in from across the screen and settle into the cells of the R (the
 * 10 x 12 grid of design/logo/r-shaders.html), each growing into a graphite block as it lands. How
 * far they have come follows the page's loading: the DOM, every non-lazy file, and the black hole's
 * first frame (site.ts and blackhole-gl.ts send "bh:frame"). A light sweeps across the finished R. Then its bottom-right corner lifts and the
 * whole screen folds away toward the top left like a page turned over, showing the site beneath.
 * The page sends "site:ready" as the fold starts, so the hero's entrance plays as it is revealed.
 */

export const LOADER_CSS = `
#site-loader{position:fixed;inset:0;z-index:9999;display:none;background:#0c0c0c;color:#f5f5f5;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
  -webkit-font-smoothing:antialiased;will-change:clip-path}
html.is-loading #site-loader,html.is-leaving #site-loader{display:block}
html.is-loading{overflow:hidden}
#site-loader .sl-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  font-variant-numeric:tabular-nums;color:#e6e6e6}
`;

function siteLoader() {
  const d = document.documentElement;
  const t0 = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let want = 0.06; // where the count is heading
  let shown = 0; // what it shows
  let done = false; // everything has loaded
  let ready = false; // the screen has started to go
  const got: Record<string, boolean> = {};
  let root: HTMLElement | null = null;

  d.classList.add("is-loading");
  (window as Window & { siteReady?: () => boolean }).siteReady = () => ready;

  const raise = (p: number) => {
    if (p > want) want = p;
  };
  const finish = () => {
    done = true;
    raise(1);
  };
  const step = (k: string) => {
    got[k] = true;
    raise(got.load && got.hole ? 1 : got.load || got.hole ? 0.72 : 0.4);
    if (got.load && got.hole) finish();
  };
  document.addEventListener("DOMContentLoaded", () => raise(0.32));
  addEventListener("load", () => step("load"));
  addEventListener("bh:frame", () => step("hole"));
  setTimeout(finish, 6000);

  // ---- The particles that become the R ----
  const R_MAP = [
    "XXXXXXX...", "XXXXXXXX..", "XX....XXX.", "XX.....XX.", "XX.....XX.", "XX....XXX.",
    "XXXXXXXX..", "XXXXXXX...", "XX..XXX...", "XX...XXX..", "XX....XXX.", "XX.....XXX",
  ];
  type Cell = { sx: number; sy: number; tx: number; ty: number; delay: number; swirl: number; r0: number; ph: number; row: number; col: number; u: number; tint: number };
  type Dust = { x: number; y: number; vx: number; vy: number; s: number; a: number; w: number; ph: number };
  let cv: HTMLCanvasElement | null = null;
  let g: CanvasRenderingContext2D | null = null;
  let cells: Cell[] = [];
  let dust: Dust[] = [];
  let W = 0;
  let H = 0;
  let unit = 0; // one cell, in CSS pixels
  let sheenAt = 0; // when the light starts across the finished R
  const ASSEMBLE = 1600;
  const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const smooth = (a: number, b: number, x: number) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  /** Places the R in the middle of the screen and scatters the particles. Run again on resize. */
  const setup = () => {
    if (!cv) return;
    W = innerWidth;
    H = innerHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    unit = Math.max(9, Math.min(20, Math.min(W, H) * 0.032));
    const ox = W / 2 - 5 * unit;
    const oy = H / 2 - 6 * unit - Math.min(40, H * 0.04);
    const old = cells;
    cells = [];
    R_MAP.forEach((line, row) =>
      [...line].forEach((ch, col) => {
        if (ch !== "X") return;
        const prev = old[cells.length];
        // Start anywhere on screen, but not on top of the letter.
        let sx = Math.random() * W;
        let sy = Math.random() * H;
        if (Math.abs(sx - W / 2) < 7 * unit && Math.abs(sy - H / 2) < 8 * unit) sy = sy < H / 2 ? sy - 9 * unit : sy + 9 * unit;
        cells.push({
          sx: prev ? prev.sx : sx,
          sy: prev ? prev.sy : sy,
          tx: ox + (col + 0.5) * unit,
          ty: oy + (row + 0.5) * unit,
          delay: prev ? prev.delay : Math.random() * 0.75 + row / 60,
          swirl: prev ? prev.swirl : (Math.random() - 0.5) * 1.4,
          r0: prev ? prev.r0 : 0.8 + Math.random() * 1.1,
          ph: prev ? prev.ph : Math.random() * 6.28,
          row,
          col,
          u: ((col / 9) * 0.75 - (row / 11) * 0.65 + 0.65) / 1.4,
          tint: prev ? prev.tint : (Math.random() - 0.5) * 10,
        });
      }),
    );
    if (!dust.length) {
      const n = Math.round(Math.min(220, 50 + (W * H) / 9000));
      for (let i = 0; i < n; i++) {
        dust.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10,
          s: 0.6 + Math.random() * 1.1, a: 0.06 + Math.random() * 0.3,
          w: 0.6 + Math.random() * 1.8, ph: Math.random() * 6.28,
        });
      }
    }
  };

  /** One frame of the particles. p is the count (0 to 1); sheen runs from -0.3 to 1.3 at the end. */
  const draw = (now: number, dt: number, p: number, sheen: number) => {
    if (!g) return;
    const ctx = g;
    const time = now / 1000;
    ctx.clearRect(0, 0, W, H);
    // Drifting dust, fading out as the R completes.
    const fade = 1 - smooth(0.7, 1, p);
    if (fade > 0.01) {
      for (const d of dust) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x < 0) d.x += W; else if (d.x > W) d.x -= W;
        if (d.y < 0) d.y += H; else if (d.y > H) d.y -= H;
        const a = d.a * (0.55 + 0.45 * Math.sin(time * d.w + d.ph)) * fade;
        ctx.fillStyle = `rgba(222,226,232,${a.toFixed(3)})`;
        ctx.fillRect(d.x, d.y, d.s, d.s);
      }
    }
    const side = unit * 0.84;
    for (const c of cells) {
      const k = reduce ? 1 : clamp01((p - c.delay * 0.62) / 0.38);
      const e = 1 - Math.pow(1 - k, 3);
      const dx = c.tx - c.sx;
      const dy = c.ty - c.sy;
      const dist = Math.hypot(dx, dy) || 1;
      const curve = Math.sin(Math.PI * e) * c.swirl * dist * 0.28;
      const idle = (1 - e) * 7;
      const x = c.sx + dx * e - (dy / dist) * curve + Math.sin(time * 0.9 + c.ph) * idle;
      const y = c.sy + dy * e + (dx / dist) * curve + Math.cos(time * 0.8 + c.ph) * idle;
      const land = smooth(0.72, 1, e);
      const size = c.r0 * 2 + (side - c.r0 * 2) * land;
      // A bright speck in flight; graphite once it lands, lighter at the top of the letter.
      const t = c.row / 11;
      let r = 152 - 58 * t + c.tint;
      let gg = 158 - 60 * t + c.tint;
      let b = 168 - 61 * t + c.tint;
      const lit = sheen > -1 ? Math.exp(-Math.pow(c.u - sheen, 2) * 38) : 0;
      r += (236 - r) * (1 - land) + lit * 85;
      gg += (238 - gg) * (1 - land) + lit * 88;
      b += (242 - b) * (1 - land) + lit * 92;
      const a = 0.18 + 0.82 * e;
      ctx.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},${a.toFixed(3)})`;
      const rad = size / 2 - (size / 2 - side * 0.14) * land;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - size / 2, y - size / 2, size, size, rad);
      else ctx.rect(x - size / 2, y - size / 2, size, size);
      ctx.fill();
      if (land > 0.5) {
        // A hairline of light along each block's top edge.
        ctx.fillStyle = `rgba(255,255,255,${(0.14 * land).toFixed(3)})`;
        ctx.fillRect(x - size / 2 + rad * 0.6, y - size / 2, size - rad * 1.2, 1);
      }
    }
  };

  let last = 0;
  const count = (now: number) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    last = now;
    if (!root) {
      root = document.getElementById("site-loader");
      if (root) {
        cv = root.querySelector(".sl-canvas");
        setup();
        addEventListener("resize", () => {
          if (!ready) setup();
        });
      }
    }
    // Creep while waiting, so the count never looks stuck; it never passes 90 on its own.
    if (!done && want < 0.9) want = Math.min(0.9, want + dt * 0.05);
    shown += (want - shown) * (1 - Math.exp(-dt * (done ? 9 : 4)));
    if (want - shown < 0.004) shown = want;
    // However fast the page arrives (a repeat visit comes from the cache), the particles take at
    // least ASSEMBLE ms to fly in.
    const p = reduce ? shown : Math.min(shown, (now - t0) / ASSEMBLE);
    // At 100, with the R whole, a light crosses it; then the screen goes.
    if (root && done && p >= 1 && !sheenAt) sheenAt = now + 120;
    const sheen = sheenAt && now > sheenAt ? -0.3 + ((now - sheenAt) / 560) * 1.6 : -2;
    draw(now, dt, p, sheen);
    if (sheenAt && now - sheenAt > (reduce ? 300 : 640)) leave();
    else requestAnimationFrame(count);
  };
  requestAnimationFrame(count);

  const end = () => {
    root?.remove();
    document.getElementById("site-fold")?.remove();
    d.classList.remove("is-leaving");
    d.classList.add("is-loaded");
  };

  function leave() {
    const el = root!;
    ready = true;
    d.classList.remove("is-loading");
    d.classList.add("is-leaving");
    el.style.pointerEvents = "none";
    dispatchEvent(new Event("site:ready"));
    if (reduce) {
      el.style.transition = "opacity .4s ease";
      el.style.opacity = "0";
      setTimeout(end, 450);
      return;
    }
    fold(el);
  }

  /**
   * The page turn. The fold line runs at 45°, x + y = k, and sweeps from the bottom-right corner
   * (k = W + H) to the top-left (k = 0). The loader keeps the part before the line (a clip-path);
   * the part past it is lifted and laid back over itself, mirrored across the line, and drawn on
   * a canvas as the page's silver back. The mirror of (x, y) across x + y = k is (k - y, k - x).
   */
  function fold(el: HTMLElement) {
    const W = innerWidth;
    const H = innerHeight;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const c = document.createElement("canvas");
    c.id = "site-fold";
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:10000;pointer-events:none";
    c.setAttribute("aria-hidden", "true");
    document.body.appendChild(c);
    const g = c.getContext("2d");
    if (!g) return end();
    g.scale(dpr, dpr);

    type P = [number, number];
    const rect: P[] = [[0, 0], [W, 0], [W, H], [0, H]];
    /** The screen cut by the line: the side before it (keepBefore) or past it. */
    const cut = (k: number, keepBefore: boolean): P[] => {
      const out: P[] = [];
      for (let i = 0; i < 4; i++) {
        const a = rect[i];
        const b = rect[(i + 1) % 4];
        let fa = a[0] + a[1] - k;
        let fb = b[0] + b[1] - k;
        if (!keepBefore) {
          fa = -fa;
          fb = -fb;
        }
        if (fa <= 0) out.push(a);
        if (fa < 0 !== fb < 0) {
          const t = fa / (fa - fb);
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      return out;
    };
    const trace = (pts: P[]) => {
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
    };
    // Slow lift at the corner, a quick sweep, then it settles off the top left.
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const DUR = 1250;
    const start = performance.now();

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / DUR);
      const k = (W + H) * (1 - ease(t));
      const flat = cut(k, true);
      el.style.clipPath = flat.length > 2
        ? `polygon(${flat.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})`
        : "polygon(0 0,0 0,0 0)";

      g.clearRect(0, 0, W, H);
      const lifted = cut(k, false);
      if (lifted.length > 2) {
        const flap = lifted.map(([x, y]): P => [k - y, k - x]);
        const s = (W + H - k) / Math.SQRT2; // how far the corner has travelled from the line
        const mx = k / 2; // a point on the line, (mx, mx)

        // The shadow the lifted page throws on the site just past the fold.
        g.save();
        trace(lifted);
        g.clip();
        const sh = g.createLinearGradient(mx, mx, mx + 46, mx + 46);
        sh.addColorStop(0, `rgba(0,0,0,${(0.5 * (1 - t * 0.6)).toFixed(3)})`);
        sh.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = sh;
        g.fillRect(0, 0, W, H);
        g.restore();

        // The flap's own shadow on the page it lies over.
        g.save();
        g.shadowColor = "rgba(0,0,0,.55)";
        g.shadowBlur = 36;
        g.shadowOffsetX = -10;
        g.shadowOffsetY = -10;
        trace(flap);
        g.fillStyle = "#222";
        g.fill();
        g.restore();

        // The back of the page: light catches the curve at the fold, then falls off to the tip.
        const span = Math.max(1, s);
        const back = g.createLinearGradient(mx, mx, mx - span / Math.SQRT2, mx - span / Math.SQRT2);
        back.addColorStop(0, "#5a5a5a");
        back.addColorStop(Math.min(0.3, 10 / span), "#e4e4e4");
        back.addColorStop(Math.min(0.6, 70 / span), "#8a8a8a");
        back.addColorStop(Math.min(0.85, 0.55), "#454545");
        back.addColorStop(1, "#242424");
        trace(flap);
        g.fillStyle = back;
        g.fill();
        // A hairline on the paper's cut edges.
        g.strokeStyle = "rgba(255,255,255,.22)";
        g.lineWidth = 1;
        g.stroke();
      }
      if (t < 1) requestAnimationFrame(frame);
      else end();
    };
    requestAnimationFrame(frame);
  }
}

export const LOADER_JS = `(${siteLoader.toString()})();`;
