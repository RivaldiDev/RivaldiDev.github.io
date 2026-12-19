/* Real market data for the launchpad previews.
 *
 * window.PreviewMarket.load() resolves to { tokens, solPriceUsd, fetchedAt, live }.
 * The coin list is the build-time snapshot of Solana meme coins trending over 24h
 * (trending.json, see scripts/fetch-trending.mjs). Prices, volumes and market caps are
 * refreshed live with one DexScreener request; when that fails the snapshot is used as is.
 * Any preview that shows these coins calls PreviewMarket.label() so the page says where
 * they come from: real coins, not coins launched on the preview's platform.
 */
(function () {
  if (window.PreviewMarket) return;

  var SNAPSHOT = "/previews/_market/trending.json";
  var SOL = "So11111111111111111111111111111111111111112";
  var CACHE_KEY = "preview-market-v1";
  var CACHE_MS = 60 * 1000;
  var rawFetch = window.fetch.bind(window);
  var pending = null;
  var current = null;

  function withTimeout(p, ms) {
    return Promise.race([
      p,
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error("timeout")); }, ms);
      }),
    ]);
  }

  function readCache() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (c && Date.now() - c.at < CACHE_MS) return c.data;
    } catch (e) {}
    return null;
  }

  function writeCache(data) {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
  }

  /** Fold DexScreener's live pairs into the snapshot rows (most liquid pair per coin). */
  function refresh(snap, pairs) {
    var best = {};
    pairs.forEach(function (p) {
      var a = p.baseToken && p.baseToken.address;
      if (!a) return;
      var liq = (p.liquidity && p.liquidity.usd) || 0;
      if (!best[a] || liq > ((best[a].liquidity && best[a].liquidity.usd) || 0)) best[a] = p;
    });
    var num = function (v, fallback) { var n = Number(v); return v == null || isNaN(n) ? fallback : n; };
    var tokens = snap.tokens.map(function (t) {
      var p = best[t.address];
      if (!p) return t;
      var v = p.volume || {}, c = p.priceChange || {}, tx = (p.txns && p.txns.h24) || {};
      return Object.assign({}, t, {
        priceUsd: num(p.priceUsd, t.priceUsd),
        priceNative: num(p.priceNative, t.priceNative),
        marketCap: num(p.marketCap != null ? p.marketCap : p.fdv, t.marketCap),
        fdv: num(p.fdv, t.fdv),
        liquidityUsd: num(p.liquidity && p.liquidity.usd, t.liquidityUsd),
        volume24h: num(v.h24, t.volume24h),
        volume6h: num(v.h6, t.volume6h),
        volume1h: num(v.h1, t.volume1h),
        change24h: num(c.h24, t.change24h),
        change6h: num(c.h6, t.change6h),
        change1h: num(c.h1, t.change1h),
        change5m: num(c.m5, t.change5m),
        buys24h: num(tx.buys, t.buys24h),
        sells24h: num(tx.sells, t.sells24h),
        image: (p.info && p.info.imageUrl) || t.image,
      });
    });
    var sol = best[SOL];
    return {
      source: snap.source,
      window: snap.window,
      fetchedAt: new Date().toISOString(),
      solPriceUsd: sol ? num(sol.priceUsd, snap.solPriceUsd) : snap.solPriceUsd,
      tokens: tokens,
      live: true,
    };
  }

  function load() {
    if (pending) return pending;
    var cached = readCache();
    if (cached) {
      current = cached;
      pending = Promise.resolve(cached);
      return pending;
    }
    pending = rawFetch(SNAPSHOT)
      .then(function (r) { return r.json(); })
      .then(function (snap) {
        snap.live = false;
        current = snap;
        var ids = [SOL].concat(snap.tokens.map(function (t) { return t.address; })).slice(0, 30);
        return withTimeout(
          rawFetch("https://api.dexscreener.com/tokens/v1/solana/" + ids.join(",")).then(function (r) {
            if (!r.ok) throw new Error(String(r.status));
            return r.json();
          }),
          4000
        )
          .then(function (pairs) { return refresh(snap, pairs); })
          .catch(function () { return snap; });
      })
      .then(function (data) {
        current = data;
        if (data.live) writeCache(data);
        return data;
      });
    return pending;
  }

  var labelShown = false;
  /** A small fixed note that these are real coins shown as sample data. */
  function label() {
    if (labelShown || !document.body) return;
    labelShown = true;
    var el = document.createElement("a");
    el.href = "https://dexscreener.com/solana";
    el.target = "_blank";
    el.rel = "noopener noreferrer";
    el.setAttribute("data-preview-market-label", "");
    el.title = "Real Solana meme coins trending over 24h on DexScreener, shown as sample data. None of them launched on this platform.";
    el.textContent = window.innerWidth < 640 ? "Sample data: DexScreener 24h" : "Sample data: real 24h trending coins from DexScreener";
    el.style.cssText = [
      "position:fixed", "left:12px", "bottom:" + (window.innerWidth < 640 ? "76px" : "12px"), "z-index:2147483646",
      "font:500 11px/1.2 ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif",
      "color:#f5f5f5", "background:rgba(16,16,16,.82)", "border:1px solid rgba(255,255,255,.16)",
      "border-radius:999px", "padding:6px 10px", "text-decoration:none", "letter-spacing:0",
      "backdrop-filter:blur(6px)", "-webkit-backdrop-filter:blur(6px)", "pointer-events:auto",
    ].join(";");
    document.body.appendChild(el);
  }

  function labelWhenReady() {
    if (document.body) label();
    else document.addEventListener("DOMContentLoaded", label, { once: true });
  }

  window.PreviewMarket = {
    load: load,
    label: labelWhenReady,
    get current() { return current; },
  };
})();
