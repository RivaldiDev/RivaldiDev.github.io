/* Answers this preview's indexer API with real market data.
 *
 * The site reads coins, totals and the SOL price from a local indexer (http://127.0.0.1:19797)
 * that only exists next to the real app. Here those requests are answered in the
 * browser from window.PreviewMarket (/previews/_market/market.js): Solana meme
 * coins trending over 24h on DexScreener, with their live price, market cap,
 * volume, trades and price changes. Amounts are converted to SOL at the live SOL
 * price, in the indexer's units (lamports as decimal strings, changes as fractions).
 *
 * None of these coins launched on this platform, and all of them have left their
 * launch curve. So that the bonding views have rows, pairs younger than 48 hours
 * are shown as bonding, at their market cap against a $250k milestone; older
 * ones as graduated, with the SOL side of their real liquidity in the pool.
 * Coin images come from DexScreener through the metadata route (/m/resolve).
 */
(function () {
  if (window.__PREVIEW_MARKET_API__) return;
  window.__PREVIEW_MARKET_API__ = true;

  var BASE = "http://127.0.0.1:19797";
  var ROOT = "/previews/pad-5/";
  var DEMO_PAGES = /^(t|portfolio)\/([^/]+)/;
  var META = "https://api.dexscreener.com/tokens/v1/solana/";
  var MILESTONE_SOL = 85;
  var MILESTONE_USD = 250000;
  var YOUNG_MS = 48 * 3600 * 1000;
  var LAMPORTS = 1e9;
  var rawFetch = window.fetch.bind(window);
  var built = null;

  var QUOTE = { mint: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Wrapped SOL", decimals: 9, isSol: true };

  function lamports(sol) {
    return String(Math.max(0, Math.round((Number(sol) || 0) * LAMPORTS)));
  }

  function iso(ms) {
    return new Date(ms).toISOString();
  }

  /** 25 prices over 24 hours, through the real 24h, 6h, 1h and 5m changes. */
  function spark(p, t) {
    var at = function (pct) { return pct == null || pct <= -100 ? null : p / (1 + pct / 100); };
    var anchors = [[0, at(t.change24h)], [18, at(t.change6h)], [23, at(t.change1h)], [24 - 5 / 60, at(t.change5m)], [24, p]]
      .filter(function (a) { return a[1] != null && isFinite(a[1]); });
    var out = [];
    for (var h = 0; h <= 24; h++) {
      var v = null;
      for (var i = 0; i < anchors.length - 1; i++) {
        var a = anchors[i], b = anchors[i + 1];
        if (h >= a[0] && h <= b[0]) { v = a[1] + (b[1] - a[1]) * ((h - a[0]) / (b[0] - a[0] || 1)); break; }
      }
      if (v == null && anchors.length && h <= anchors[0][0]) v = anchors[0][1];
      out.push(v);
    }
    return out;
  }

  function stageFor(sol) {
    return sol >= 300 ? "king-puffer" : sol >= 85 ? "fully-puffed" : sol >= 40 ? "big-puffer" : sol >= 10 ? "puffer" : "fry";
  }

  function toToken(t, sol, now, i) {
    var priceSol = t.priceUsd / sol;
    var created = t.pairCreatedAt || now - 86400000 * 30;
    var young = now - created < YOUNG_MS;
    var progress = young ? Math.max(0.05, Math.min(0.95, (t.marketCap || 0) / MILESTONE_USD)) : 1;
    var realSol = young ? progress * MILESTONE_SOL : (t.liquidityUsd || 0) / 2 / sol;
    var change = t.change24h == null ? null : t.change24h / 100;
    var volSol = (t.volume24h || 0) / sol;
    // The pool fee follows how fast the price moves: 2% calm, up to 10%.
    var feeRate = Math.round(20000 + Math.min(80000, Math.abs(t.change1h || 0) * 1500 + Math.abs(t.change5m || 0) * 4000));
    var slot = String(380000000 + Math.round((created - 1.79e12) / 400));
    return {
      mint: t.address,
      creator: t.pairAddress,
      name: (t.name || t.symbol || "").trim(),
      symbol: (t.symbol || "").trim(),
      uri: META + t.address,
      status: young ? "bonding" : "graduated",
      createdAt: iso(created),
      createdSlot: slot,
      createdSignature: t.pairAddress,
      graduatedAt: young ? null : iso(created + 3600000),
      whirlpool: t.pairAddress,
      devBuyTokens: "0",
      priceSol: priceSol,
      marketCapSol: (t.marketCap || t.fdv || 0) / sol,
      realSolLamports: lamports(realSol),
      progress: progress,
      volume24hLamports: lamports(volSol),
      trades24h: (t.buys24h || 0) + (t.sells24h || 0),
      price24hAgoSol: change == null || change <= -1 ? null : priceSol / (1 + change),
      change24h: change,
      lastTradeAt: iso(now - (i % 5) * 7000),
      holders: null,
      spark: spark(priceSol, t),
      quote: QUOTE,
      feeMode: ["creator", "buyback", "rewards"][i % 3],
      graduationTarget: lamports(MILESTONE_SOL),
      launchSignature: t.pairAddress,
      launchSlot: slot,
      position: t.pairAddress,
      positionMint: t.pairAddress,
      coinIsA: true,
      launchTick: 0,
      feeRate: feeRate,
      stage: stageFor(realSol),
      puffFeesTotal: lamports(volSol * ((feeRate - 20000) / 1e6) * 0.87),
      baseFeesTotal: lamports(volSol * 0.0174),
      _image: t.image || null,
      _volume: t.volume24h || 0,
    };
  }

  function data() {
    if (!built) {
      built = window.PreviewMarket.load().then(function (m) {
        var sol = m.solPriceUsd || 1;
        var now = Date.parse(m.fetchedAt) || Date.now();
        var tokens = m.tokens.filter(function (t) { return t.priceUsd > 0; }).map(function (t, i) { return toToken(t, sol, now, i); });
        return { market: m, sol: sol, now: now, tokens: tokens };
      });
    }
    return built;
  }

  function json(body, status) {
    return new Response(JSON.stringify(body), { status: status || 200, headers: { "content-type": "application/json" } });
  }

  function clean(t) {
    var o = {};
    for (var k in t) if (k.charAt(0) !== "_") o[k] = t[k];
    return o;
  }

  var SORTS = {
    new: function (a, b) { return b.createdAt.localeCompare(a.createdAt); },
    marketcap: function (a, b) { return b.marketCapSol - a.marketCapSol; },
    volume: function (a, b) { return b._volume - a._volume; },
    progress: function (a, b) { return b.progress - a.progress || b._volume - a._volume; },
    gain: function (a, b) { return (b.change24h || 0) - (a.change24h || 0); },
    traded: function (a, b) { return b.trades24h - a.trades24h; },
    holders: function (a, b) { return b._volume - a._volume; },
    fee: function (a, b) { return b.feeRate - a.feeRate; },
  };

  function listTokens(d, q) {
    var rows = d.tokens.slice();
    var status = q.get("status");
    if (status === "bonding" || status === "graduated") rows = rows.filter(function (t) { return t.status === status; });
    var mints = q.get("mints");
    if (mints) {
      var set = mints.split(",");
      rows = rows.filter(function (t) { return set.indexOf(t.mint) !== -1; });
    }
    var since = Number(q.get("since"));
    if (since) rows = rows.filter(function (t) { return Date.parse(t.createdAt) >= since * 1000; });
    var quote = q.get("quote");
    if (quote && quote !== "sol" && quote !== QUOTE.mint) rows = [];
    rows.sort(SORTS[q.get("sort")] || SORTS.new);
    var offset = Math.max(0, Number(q.get("offset")) || 0);
    var limit = Math.min(100, Math.max(1, Number(q.get("limit")) || 50));
    var withSpark = q.get("spark") === "1";
    return {
      tokens: rows.slice(offset, offset + limit).map(function (t) {
        var o = clean(t);
        if (!withSpark) delete o.spark;
        return o;
      }),
    };
  }

  function sum(rows, f) {
    return rows.reduce(function (s, t) { return s + f(t); }, 0);
  }

  function stats(d) {
    var rows = d.tokens;
    var vol = sum(rows, function (t) { return Number(t.volume24hLamports); });
    var trades = sum(rows, function (t) { return t.trades24h; });
    // Fees as this platform would take them on that volume: 0.74% to the coin, 1% to the platform.
    var creator = Math.round(vol * 0.0074), platform = Math.round(vol * 0.01);
    var bonding = rows.filter(function (t) { return t.status === "bonding"; }).length;
    var at = iso(d.now);
    return {
      volumeLamports: String(vol),
      volume24hLamports: String(vol),
      trades: trades,
      trades24h: trades,
      fees: { creatorLamports: String(creator), platformLamports: String(platform), totalLamports: String(creator + platform) },
      paidOut: { lamports: String(creator), tokens: "0", claims: rows.length },
      byQuote: [{ quote: QUOTE, coins: rows.length, volume: String(vol), volume24h: String(vol), creatorFees: String(creator), platformFees: String(platform) }],
      coins: {
        live: rows.length,
        bonding: bonding,
        graduated: rows.length - bonding,
        launched24h: rows.filter(function (t) { return d.now - Date.parse(t.createdAt) < 86400000; }).length,
      },
      at: at,
    };
  }

  function answer(path, q) {
    return data().then(function (d) {
      var m;
      if (path === "/tokens") {
        var out = listTokens(d, q);
        if (out.tokens.length) window.PreviewMarket.label();
        return json(out);
      }
      if (path === "/price/sol") return json({ usd: d.sol, at: iso(d.now), source: "DexScreener" });
      if (path === "/stats") return json(stats(d));
      if (path === "/health") return json({ ok: true });
      if ((m = /^\/tokens\/([^/]+)$/.exec(path))) {
        var t = d.tokens.filter(function (x) { return x.mint === decodeURIComponent(m[1]); })[0];
        if (!t) return json({ error: "not found" }, 404);
        window.PreviewMarket.label();
        return json(Object.assign(clean(t), { launchBuys: "unknown", graduation: t.graduatedAt ? { signature: t.launchSignature, at: t.graduatedAt } : null }));
      }
      return null;
    });
  }

  function resolveMeta(uri) {
    return data().then(function (d) {
      var t = d.tokens.filter(function (x) { return x.uri === uri; })[0];
      if (!t) return json(null, 404);
      return json({ name: t.name, symbol: t.symbol, description: null, image: t._image, links: {}, source: "remote" });
    });
  }

  /* The landing page fades its blocks in (.ld-rise -> .is-in) with an observer that only
   * sees the blocks present when it mounts. Blocks that appear once the coins arrive
   * (the top coins board) get the same treatment here, or they would stay invisible. */
  function revealLateBlocks() {
    if (!("IntersectionObserver" in window) || !("MutationObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    var seen = typeof WeakSet === "function" ? new WeakSet() : null;
    var queued = false;
    function scan() {
      queued = false;
      var els = document.querySelectorAll(".ld .ld-rise:not(.is-in)");
      for (var i = 0; i < els.length; i++) {
        if (seen && seen.has(els[i])) continue;
        if (seen) seen.add(els[i]);
        io.observe(els[i]);
      }
    }
    new MutationObserver(function () {
      if (!queued) { queued = true; requestAnimationFrame(scan); }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  revealLateBlocks();

  window.fetch = function (input, init) {
    var url;
    try {
      url = typeof input === "string" ? input : input instanceof URL ? input.href : input && input.url;
    } catch (e) {}
    if (typeof url === "string" && window.PreviewMarket) {
      if (url.indexOf(BASE + "/") === 0) {
        var u = new URL(url);
        var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
        if (method === "GET") {
          return answer(u.pathname, u.searchParams).then(function (res) { return res || rawFetch(input, init); });
        }
      } else {
        var r = new URL(url, location.href);
        if (r.origin === location.origin && r.pathname === "/m/resolve") {
          var uri = r.searchParams.get("uri") || "";
          if (uri.indexOf(META) === 0) return resolveMeta(uri);
        }
        // Only the demo-1 coin and wallet pages are exported: the router's page and prefetch
        // requests for a listed coin or wallet are answered with those instead of a 404.
        if (r.origin === location.origin && r.pathname.indexOf(ROOT) === 0) {
          var m = DEMO_PAGES.exec(r.pathname.slice(ROOT.length));
          if (m && m[2] !== "demo-1") {
            r.pathname = ROOT + m[1] + "/demo-1" + r.pathname.slice(ROOT.length + m[0].length);
            return rawFetch(typeof input === "string" || input instanceof URL ? r.href : new Request(r.href, input), init);
          }
        }
      }
    }
    return rawFetch(input, init);
  };
})();
