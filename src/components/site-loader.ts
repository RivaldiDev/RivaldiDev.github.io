/**
 * The home page's loading screen. Inlined into <head> (Layout.astro), so it paints before any
 * bundle arrives.
 *
 * It counts to 100 while the page loads: the DOM, every non-lazy file, and the black hole's first
 * frame (site.ts and blackhole-gl.ts send "bh:frame"). Then its bottom-right corner lifts and the
 * whole screen folds away toward the top left like a page turned over, showing the site beneath.
 * The page sends "site:ready" as the fold starts, so the hero's entrance plays as it is revealed.
 */

export const LOADER_CSS = `
#site-loader{position:fixed;inset:0;z-index:9999;display:none;background:#0c0c0c;color:#f5f5f5;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Helvetica Neue",Helvetica,Arial,sans-serif;
  -webkit-font-smoothing:antialiased;will-change:clip-path}
html.is-loading #site-loader,html.is-leaving #site-loader{display:block}
html.is-loading{overflow:hidden}
#site-loader .sl-mark{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;
  animation:sl-in .9s cubic-bezier(.22,1,.36,1) both}
#site-loader .sl-mark img{display:block;width:100%;height:100%}
#site-loader .sl-mark::after{content:"";position:absolute;inset:0;
  background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.6) 50%,transparent 62%) no-repeat;
  background-size:300% 100%;mix-blend-mode:screen;
  -webkit-mask:url(/assets/logo/r-still.png) center/contain no-repeat;mask:url(/assets/logo/r-still.png) center/contain no-repeat;
  animation:sl-sheen 2.6s cubic-bezier(.45,0,.2,1) .4s infinite}
#site-loader .sl-foot{position:absolute;left:clamp(20px,4vw,48px);right:clamp(20px,4vw,48px);bottom:clamp(22px,4vw,44px);
  display:flex;align-items:flex-end;justify-content:space-between;gap:24px;animation:sl-in .9s cubic-bezier(.22,1,.36,1) .08s both}
#site-loader .sl-name{font-size:13px;font-weight:600;letter-spacing:.01em}
#site-loader .sl-role{margin-top:5px;font-size:12px;color:#7d7d7d}
#site-loader .sl-num{font-size:clamp(56px,9vw,120px);line-height:.78;font-weight:200;letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;color:#e6e6e6}
#site-loader .sl-num::after{content:"%";margin-left:.06em;font-size:.26em;letter-spacing:0;color:#7d7d7d;vertical-align:top}
#site-loader .sl-line{position:absolute;left:0;right:0;bottom:0;height:1px;background:rgba(245,245,245,.07)}
#site-loader .sl-bar{height:100%;background:linear-gradient(90deg,rgba(245,245,245,.1),#f5f5f5);transform-origin:left;transform:scaleX(0)}
@keyframes sl-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes sl-sheen{0%{background-position:100% 0}55%,100%{background-position:0 0}}
@media (prefers-reduced-motion:reduce){#site-loader .sl-mark,#site-loader .sl-foot{animation:none}#site-loader .sl-mark::after{display:none}}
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
  let num: HTMLElement | null = null;
  let bar: HTMLElement | null = null;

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

  let last = 0;
  const count = (now: number) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016;
    last = now;
    if (!root) {
      root = document.getElementById("site-loader");
      if (root) {
        num = root.querySelector(".sl-num");
        bar = root.querySelector(".sl-bar");
      }
    }
    // Creep while waiting, so the count never looks stuck; it never passes 90 on its own.
    if (!done && want < 0.9) want = Math.min(0.9, want + dt * 0.05);
    shown += (want - shown) * (1 - Math.exp(-dt * (done ? 9 : 4)));
    if (want - shown < 0.004) shown = want;
    if (num) num.textContent = String(Math.round(shown * 100));
    if (bar) bar.style.transform = `scaleX(${shown.toFixed(4)})`;
    // At 100, hold a beat, so the full count is seen.
    if (root && done && shown >= 1 && now - t0 > 700) setTimeout(leave, 160);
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
