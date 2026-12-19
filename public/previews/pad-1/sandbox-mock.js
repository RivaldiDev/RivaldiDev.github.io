if (location.pathname.indexOf("/previews/pad-1") === 0) {
  history.replaceState(null, "", location.pathname.replace(/^\/previews\/pad-1\/?/, "/") || "/");
}
/* Shared offline sandbox interceptor for converted launchpad previews */
(function () {
  if (window.__SANDBOX_MOCK_INSTALLED__) return;
  window.__SANDBOX_MOCK_INSTALLED__ = true;

  var NOW = Math.floor(Date.now() / 1000);
  var DEMO_TOKENS = [
    {
      id: "demo-1",
      mint: "DemoMint11111111111111111111111111111111111",
      address: "0x1111111111111111111111111111111111111111",
      tokenAddress: "0x1111111111111111111111111111111111111111",
      name: "Sample Alpha",
      symbol: "ALPHA",
      ticker: "ALPHA",
      description: "Sample token inside this offline preview.",
      chain: "solana",
      price: 0.0142,
      priceUsd: 0.0142,
      marketCap: 142000,
      marketCapUsd: 142000,
      mcap: 142000,
      volume24h: 48200,
      volume24hUsd: 48200,
      change24h: 24.6,
      priceChange24h: 24.6,
      holders: 412,
      progress: 78,
      curveProgress: 78,
      graduated: false,
      createdAt: NOW - 86400 * 2,
      trades: 318,
      feesEarned: 1240,
      feesSol: 12.4,
      image: "",
      logo: "",
      verified: true,
    },
    {
      id: "demo-2",
      mint: "DemoMint22222222222222222222222222222222222",
      address: "0x2222222222222222222222222222222222222222",
      tokenAddress: "0x2222222222222222222222222222222222222222",
      name: "Sample Beta",
      symbol: "BETA",
      ticker: "BETA",
      description: "Graduated sample token for preview testing.",
      chain: "solana",
      price: 0.0481,
      priceUsd: 0.0481,
      marketCap: 481000,
      marketCapUsd: 481000,
      mcap: 481000,
      volume24h: 112500,
      volume24hUsd: 112500,
      change24h: 51.2,
      priceChange24h: 51.2,
      holders: 1094,
      progress: 100,
      curveProgress: 100,
      graduated: true,
      createdAt: NOW - 86400 * 5,
      trades: 904,
      feesEarned: 3820,
      feesSol: 34.1,
      image: "",
      logo: "",
      verified: true,
    },
    {
      id: "demo-3",
      mint: "DemoMint33333333333333333333333333333333333",
      address: "0x3333333333333333333333333333333333333333",
      tokenAddress: "0x3333333333333333333333333333333333333333",
      name: "Sample Gamma",
      symbol: "GAMMA",
      ticker: "GAMMA",
      description: "New bonding curve token for preview testing.",
      chain: "robinhood",
      price: 0.0046,
      priceUsd: 0.0046,
      marketCap: 46000,
      marketCapUsd: 46000,
      mcap: 46000,
      volume24h: 14900,
      volume24hUsd: 14900,
      change24h: -3.4,
      priceChange24h: -3.4,
      holders: 128,
      progress: 34,
      curveProgress: 34,
      graduated: false,
      createdAt: NOW - 3600 * 6,
      trades: 92,
      feesEarned: 310,
      feesSol: 2.8,
      image: "",
      logo: "",
      verified: false,
    },
  ];

  function jsonRes(body, status) {
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  function makeCandles(base) {
    var out = [];
    var p = base * 0.72;
    for (var i = 0; i < 40; i++) {
      var o = p;
      var delta = (Math.sin(i * 0.6) + 0.25) * base * 0.04;
      var c = Math.max(base * 0.2, o + delta);
      out.push({
        time: NOW - (40 - i) * 300,
        open: Number(o.toFixed(6)),
        high: Number((Math.max(o, c) * 1.03).toFixed(6)),
        low: Number((Math.min(o, c) * 0.97).toFixed(6)),
        close: Number(c.toFixed(6)),
        volume: 1000 + i * 140,
      });
      p = c;
    }
    return out;
  }

  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var isApi = url.indexOf("/api/") !== -1 || url.indexOf("/v1/") !== -1;
    if (!isApi) {
      return origFetch(input, init).catch(function () {
        return jsonRes({ ok: true, demo: true });
      });
    }

    var low = url.toLowerCase();
    if (low.indexOf("candle") !== -1 || low.indexOf("chart") !== -1 || low.indexOf("ohlc") !== -1) {
      return Promise.resolve(jsonRes({ candles: makeCandles(0.0142), data: makeCandles(0.0142) }));
    }
    if (low.indexOf("stat") !== -1 || low.indexOf("summary") !== -1 || low.indexOf("overview") !== -1 || low.indexOf("platform") !== -1) {
      return Promise.resolve(jsonRes({
        ok: true,
        totalVolume: 175600,
        volume24h: 175600,
        coinsLaunched: 3,
        totalCoins: 3,
        graduated: 1,
        feesEarned: 5370,
        totalFeesUsd: 5370,
        totalTradedSol: 49.3,
        activeTokens: 3,
        solPrice: 142.5,
        ethPrice: 2850.0,
        prices: { sol: 142.5, eth: 2850.0, btc: 91200.0 },
      }));
    }
    if (low.indexOf("price") !== -1) {
      return Promise.resolve(jsonRes({ sol: 142.5, eth: 2850.0, usd: 142.5, ok: true }));
    }
    if (low.indexOf("token") !== -1 || low.indexOf("coin") !== -1 || low.indexOf("launch") !== -1 || low.indexOf("pulse") !== -1 || low.indexOf("screener") !== -1 || low.indexOf("trend") !== -1 || low.indexOf("market") !== -1) {
      return Promise.resolve(jsonRes({
        ok: true,
        tokens: DEMO_TOKENS,
        coins: DEMO_TOKENS,
        items: DEMO_TOKENS,
        data: DEMO_TOKENS,
        markets: [],
        pad1: [],
        total: DEMO_TOKENS.length,
        demo: true,
      }));
    }
    if (low.indexOf("trade") !== -1 || low.indexOf("holder") !== -1 || low.indexOf("ledger") !== -1 || low.indexOf("reward") !== -1 || low.indexOf("position") !== -1) {
      return Promise.resolve(jsonRes({ ok: true, items: [], trades: [], holders: [], ledger: [], rewards: [], positions: [], data: [] }));
    }
    return Promise.resolve(jsonRes({ ok: true, demo: true, markets: [], pad1: [], data: [], items: [] }));
  };
  // ---- Real market data: the sample coins become real Solana meme coins trending over 24h ----
  var realFetch = window.fetch;
  var marketP = null;
  function marketReady() {
    if (marketP) return marketP;
    marketP = new Promise(function (resolve) {
      function go() {
        window.PreviewMarket.load().then(resolve, function () { resolve(null); });
      }
      if (window.PreviewMarket) return go();
      var s = document.createElement("script");
      s.src = "/previews/_market/market.js";
      s.onload = go;
      s.onerror = function () { resolve(null); };
      (document.head || document.documentElement).appendChild(s);
    }).then(function (m) {
      if (m && m.tokens && m.tokens.length) {
        var real = m.tokens.map(function (t, i) {
          var trades = (t.buys24h || 0) + (t.sells24h || 0);
          return {
            id: "demo-" + (i + 1),
            mint: t.address,
            address: t.address,
            tokenAddress: t.address,
            name: t.name,
            symbol: t.symbol,
            ticker: t.symbol,
            description: "Real coin trending on DexScreener over 24h, shown as sample data. It did not launch here.",
            chain: "solana",
            price: t.priceUsd,
            priceUsd: t.priceUsd,
            marketCap: t.marketCap,
            marketCapUsd: t.marketCap,
            mcap: t.marketCap,
            volume24h: t.volume24h,
            volume24hUsd: t.volume24h,
            change24h: t.change24h,
            priceChange24h: t.change24h,
            liquidity: t.liquidityUsd,
            holders: trades,
            progress: 100,
            curveProgress: 100,
            graduated: true,
            createdAt: t.pairCreatedAt ? Math.floor(t.pairCreatedAt / 1000) : NOW - 86400,
            trades: trades,
            feesEarned: 0,
            feesSol: 0,
            image: t.image || "",
            logo: t.image || "",
            verified: false,
          };
        });
        DEMO_TOKENS.length = 0;
        Array.prototype.push.apply(DEMO_TOKENS, real);
      }
      return m;
    });
    return marketP;
  }
  marketReady();

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("dexscreener.com") !== -1 || url.indexOf("/previews/_market/") !== -1) return origFetch(input, init);
    var isApi = url.indexOf("/api/") !== -1 || url.indexOf("/v1/") !== -1;
    if (!isApi) return realFetch(input, init);
    return marketReady().then(function (m) {
      var low = url.toLowerCase();
      if (m && (low.indexOf("candle") !== -1 || low.indexOf("chart") !== -1 || low.indexOf("ohlc") !== -1)) {
        var hit = DEMO_TOKENS.filter(function (t) { return url.indexOf(t.mint) !== -1 || url.indexOf(t.id + "/") !== -1 || url.indexOf(t.id + "?") !== -1; })[0] || DEMO_TOKENS[0];
        var c = makeCandles(hit.priceUsd || 0.0142);
        return jsonRes({ candles: c, data: c });
      }
      return realFetch(input, init);
    });
  };
  // ---- Petal reads coins as "markets" (its own shape): serve the real trending coins in it ----
  var listFetch = window.fetch;
  function num(v) { return v == null || isNaN(Number(v)) ? null : Number(v); }
  function toMarket(t) {
    var buys = t.buys24h || 0, sells = t.sells24h || 0;
    var native = t.priceNative != null ? t.priceNative : null;
    return {
      token: t.address,
      pair: t.pairAddress,
      source: "own-sol",
      chain: "solana",
      dex: t.dex,
      symbol: String(t.symbol || "").trim(),
      name: String(t.name || "").trim(),
      icon: t.image || null,
      image: t.image || null,
      description: "",
      createdAt: t.pairCreatedAt || Date.now() - 86400000,
      priceUsd: num(t.priceUsd),
      priceNative: native,
      marketCapUsd: num(t.marketCap),
      fdvUsd: num(t.fdv),
      liquidityUsd: num(t.liquidityUsd),
      volume24hUsd: num(t.volume24h),
      volume6hUsd: num(t.volume6h),
      volume1hUsd: num(t.volume1h),
      volume1h: num(t.volume1h),
      change24h: num(t.change24h),
      change6h: num(t.change6h),
      change1h: num(t.change1h),
      change5m: num(t.change5m),
      buys24h: buys,
      sells24h: sells,
      trades24h: buys + sells,
      holders: null,
      phase: "graduated",
      progress: 1,
      verified: false,
      decimals: 6,
      links: {},
      creator: null,
      creatorFees: null,
      views: null,
      stats: { buys24h: buys, sells24h: sells, netBuy1h: 0, netBuy24h: 0, top10: null, devHold: null, devSold: false, sniperHold: null },
      url: t.url,
    };
  }
  var SORT = {
    volume: "volume24hUsd", volume1h: "volume1hUsd", mcap: "marketCapUsd", liquidity: "liquidityUsd",
    change: "change24h", trades: "trades24h", new: "createdAt", progress: "volume24hUsd",
    holders: "trades24h", netBuy: "volume1hUsd",
  };
  function marketList(m, url) {
    var q = new URL(url, location.origin).searchParams;
    var all = m.tokens.map(toMarket);
    var chain = q.get("chain");
    if (chain && chain.split(",").indexOf("solana") === -1) all = [];
    var search = (q.get("q") || "").toLowerCase();
    if (search) all = all.filter(function (x) { return (x.symbol + " " + x.name + " " + x.token).toLowerCase().indexOf(search) !== -1; });
    var view = q.get("view") || "all";
    var key = SORT[q.get("sort")] || (view === "new" ? "createdAt" : "volume24hUsd");
    var dir = q.get("dir") === "asc" ? 1 : -1;
    all.sort(function (a, b) { return dir * ((a[key] || 0) - (b[key] || 0)); });
    if (view === "curve") all = [];
    else if (view === "new" || view === "graduated") {
      // Pulse shows both columns: the youngest third of the coins as new, the rest as graduated.
      var byAge = all.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
      var young = byAge.slice(0, Math.ceil(byAge.length / 3)).map(function (x) { return x.token; });
      all = all.filter(function (x) { return (young.indexOf(x.token) !== -1) === (view === "new"); });
    }
    var off = Number(q.get("offset")) || 0, lim = Number(q.get("limit")) || 60;
    return { markets: all.slice(off, off + lim), total: all.length, nextOffset: off + lim < all.length ? off + lim : null };
  }
  /** Price h hours ago on a line through the real price points we have: 24h, 6h, 1h and 5m ago, and now. */
  function priceAt(t, h) {
    var p = t.priceUsd;
    var at = function (c) { return c == null ? null : p / (1 + c / 100); };
    var anchors = [[24, at(t.change24h)], [6, at(t.change6h)], [1, at(t.change1h)], [5 / 60, at(t.change5m)], [0, p]]
      .filter(function (a) { return a[1] != null && isFinite(a[1]) && a[1] > 0; });
    if (h >= anchors[0][0]) return anchors[0][1];
    for (var i = 0; i < anchors.length - 1; i++) {
      var a = anchors[i], b = anchors[i + 1];
      if (h <= a[0] && h >= b[0]) return a[1] + (b[1] - a[1]) * ((a[0] - h) / (a[0] - b[0]));
    }
    return p;
  }
  var WINDOWS = { "5m": [5 / 60, "change5m"], "30m": [0.5, null], "1h": [1, "change1h"], "4h": [4, null], "6h": [6, "change6h"], "24h": [24, "change24h"] };
  function sparkSeries(t, win) {
    var w = WINDOWS[win] || WINDOWS["24h"], span = w[0];
    if (!t.priceUsd || (w[1] && t[w[1]] == null)) return { points: [], start: 0, step: 0, change: null, status: "none" };
    var n = 25, pts = [];
    for (var k = 0; k < n; k++) pts.push(priceAt(t, span * (1 - k / (n - 1))));
    var change = w[1] ? num(t[w[1]]) : Math.round((t.priceUsd / pts[0] - 1) * 1000) / 10;
    return { points: pts, start: Date.now() - span * 3600000, step: (span * 3600000) / (n - 1), change: change, status: "ok" };
  }
  var TF = { "1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
  /** Candles (in SOL, as the chart expects) along that line, for the last 24h at most. Volume follows the real 24h, 6h and 1h volumes. */
  function candles(t, tf, solUsd) {
    var sec = TF[tf] || 300, now = Math.floor(Date.now() / 1000), toNative = t.priceNative && t.priceUsd ? t.priceNative / t.priceUsd : 1 / (solUsd || 1);
    var born = t.pairCreatedAt ? Math.floor(t.pairCreatedAt / 1000) : now - 86400;
    var from = Math.max(now - 86400, born), count = Math.min(300, Math.max(1, Math.ceil((now - from) / sec)));
    var start = Math.floor(now / sec) * sec - (count - 1) * sec;
    var v24 = t.volume24h || 0, v6 = t.volume6h || 0, v1 = t.volume1h || 0;
    var rate = function (h) { return h <= 1 ? v1 : h <= 6 ? Math.max(0, v6 - v1) / 5 : Math.max(0, v24 - v6) / 18; }; // USD per hour
    var out = [], prev = null;
    for (var i = 0; i < count; i++) {
      var time = start + i * sec, end = Math.min(now, time + sec);
      var c = priceAt(t, (now - end) / 3600) * toNative;
      var o = prev == null ? priceAt(t, (now - time) / 3600) * toNative : prev;
      out.push({ time: time, open: o, high: Math.max(o, c), low: Math.min(o, c), close: c, volume: rate((now - time) / 3600) * (sec / 3600) * toNative });
      prev = c;
    }
    return out;
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var path = url.split("?")[0];
    // The launch form's model list is not in this preview. Once /api/config carries prices the form gets as
    // far as reading it, so answer with a clear error (the form shows "The model list did not load").
    if (/\/api\/launch\/models$/.test(path)) return Promise.resolve(jsonRes({ error: "The model list is not in this preview." }, 503));
    var list = /\/api\/markets$/.test(path);
    var one = path.match(/\/api\/markets\/([^/]+)$/);
    var candle = path.match(/\/api\/markets\/([^/]+)\/candles$/);
    var crot = path.match(/\/api\/pad1\/([^/]+)$/);
    var sub = path.match(/\/api\/markets\/([^/]+)\/(holders|dev|trades|traders|callouts|info|holder-map)$/);
    var spark = /\/api\/sparklines$/.test(path);
    var config = /\/api\/config$/.test(path);
    if (!list && !one && !spark && !config && !sub && !crot && !candle) return listFetch(input, init);
    return marketReady().then(function (m) {
      if (!m || !m.tokens || !m.tokens.length) return listFetch(input, init);
      if (list) {
        window.PreviewMarket.label();
        return jsonRes(marketList(m, url));
      }
      if (one) {
        var tok = decodeURIComponent(one[1]);
        var hit = m.tokens.filter(function (t) { return t.address === tok; })[0];
        return hit ? jsonRes(toMarket(hit)) : jsonRes({ error: "Market not found" }, 404);
      }
      if (candle) {
        var ct = m.tokens.filter(function (t) { return t.address === decodeURIComponent(candle[1]); })[0];
        if (!ct) return listFetch(input, init);
        var cs = candles(ct, new URL(url, location.origin).searchParams.get("tf"), m.solPriceUsd);
        return jsonRes({ candles: cs, data: cs });
      }
      if (crot) {
        // The real coins have no Companion.
        var known = m.tokens.some(function (t) { return t.address === decodeURIComponent(crot[1]); });
        return known ? jsonRes({ error: "This coin has no Companion" }, 404) : listFetch(input, init);
      }
      if (sub) {
        // Holders, trades and dev wallets of the real coins are not in the snapshot: show them as empty.
        var empty = {
          holders: { holders: [], total: null, source: "dexscreener" },
          "holder-map": { holders: [], links: [], source: "dexscreener" },
          dev: { creator: null, creatorIsContract: false, share: null, position: null },
          trades: { trades: [] },
          traders: { traders: [] },
          callouts: { callouts: [] },
          info: null,
        };
        return jsonRes(empty[sub[2]]);
      }
      if (spark) {
        var q = new URL(url, location.origin).searchParams;
        var series = {};
        (q.get("tokens") || "").split(",").forEach(function (a) {
          var hit = m.tokens.filter(function (t) { return t.address === a; })[0];
          if (hit) series[a] = sparkSeries(hit, q.get("window"));
        });
        return jsonRes({ series: series });
      }
      return listFetch(input, init).then(function (r) { return r.json(); }).then(function (body) {
        body.native = { solana: { usd: m.solPriceUsd, symbol: "SOL" } };
        return jsonRes(body);
      });
    });
  };
})();
