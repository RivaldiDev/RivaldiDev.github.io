if (location.pathname.indexOf("/previews/pad-3") === 0) {
  history.replaceState(null, "", location.pathname.replace(/^\/previews\/pad-3\/?/, "/") || "/");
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
        total: DEMO_TOKENS.length,
        demo: true,
      }));
    }
    if (low.indexOf("trade") !== -1 || low.indexOf("holder") !== -1 || low.indexOf("ledger") !== -1 || low.indexOf("reward") !== -1 || low.indexOf("position") !== -1) {
      return Promise.resolve(jsonRes({ ok: true, items: [], trades: [], holders: [], ledger: [], rewards: [], positions: [], data: [] }));
    }
    return Promise.resolve(jsonRes({ ok: true, demo: true, data: [], items: [] }));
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
  // ---- Parley reads coins from its market and board endpoints: serve the real trending coins in their shapes ----
  var apiFetch = window.fetch;
  function n(v) { return v == null || isNaN(Number(v)) ? null : Number(v); }
  function usd(v) {
    var x = n(v);
    if (x == null || x < 0) return null;
    var str = x >= 1 ? x.toFixed(4) : x.toPrecision(8);
    if (str.indexOf("e") !== -1) str = x.toFixed(14);
    return str.indexOf(".") === -1 ? str : str.replace(/0+$/, "").replace(/\.$/, "");
  }
  function bps(pct) { var x = n(pct); return x == null ? null : Math.round(x * 100); }
  function sym(t) { return String(t.symbol || "").trim().slice(0, 50); }
  function nm(t) { return String(t.name || "").trim().slice(0, 200); }
  function secs(t) { return t.pairCreatedAt ? Math.floor(t.pairCreatedAt / 1000) : null; }
  function trades(t) { return (t.buys24h || 0) + (t.sells24h || 0); }
  // Real per-window numbers: price change for every window, volume for 1h, 6h and 24h. The 5m volume and the
  // trade counts below 24h are not in the data, so they follow the coin's average rate over the next window up.
  function windowOf(t, span) {
    var v24 = t.volume24h || 0, v6 = t.volume6h || 0, v1 = t.volume1h || 0, tr = trades(t);
    var vol = span === "5m" ? v1 / 12 : span === "1h" ? v1 : span === "6h" ? v6 : v24;
    var change = span === "5m" ? t.change5m : span === "1h" ? t.change1h : span === "6h" ? t.change6h : t.change24h;
    return { span: span, volumeUsd: usd(vol), trades: v24 > 0 ? Math.round(tr * vol / v24) : 0, priceChangeBps: bps(change) };
  }
  function toToken(t, span) {
    return {
      token: t.address, name: nm(t), symbol: sym(t), decimals: 6, image: t.image || null,
      priceEth: null, priceUsd: usd(t.priceUsd), mcapUsd: usd(t.marketCap), liquidityUsd: usd(t.liquidityUsd),
      volume24hEth: "0", volume24hUsd: usd(t.volume24h) || "0", priceChange24hBps: bps(t.change24h),
      trades24h: trades(t), createdAt: secs(t), pool: t.pairAddress, dex: null, quote: null, feeBps: null,
      launch: "graduated", window: windowOf(t, span || "24h"), links: {}, header: t.header || null,
    };
  }
  function toDetail(t) {
    var d = toToken(t, "24h"), w = {};
    ["5m", "1h", "6h", "24h"].forEach(function (s) {
      var x = windowOf(t, s);
      w[s] = { priceChangeBps: x.priceChangeBps, volumeUsd: x.volumeUsd, trades: x.trades };
    });
    w["24h"].buys = t.buys24h || 0;
    w["24h"].sells = t.sells24h || 0;
    d.totalSupply = null;
    d.pools = [];
    d.windows = w;
    return d;
  }
  function toBoard(t) {
    return {
      platform: "Parley", token: t.address, name: nm(t), symbol: sym(t), image: t.image || null, quote: String(t.quoteSymbol || "SOL"),
      progressBps: 10000, raised: null, threshold: null, priceUsd: usd(t.priceUsd), mcapUsd: usd(t.marketCap),
      volume24hUsd: usd(t.volume24h), trades24h: trades(t), priceChange24hBps: bps(t.change24h), createdAt: secs(t),
      graduatedAt: t.dex === "pumpswap" ? secs(t) : null, pool: t.pairAddress, description: "", socials: {},
      creator: null, creatorLaunches: null, creatorMigrated: null, buys24h: t.buys24h || 0, sells24h: t.sells24h || 0,
      feesUsd: null, stats: null, taxBps: null, viewers: 0, dex: null, xAccount: null, creatorRugBps: null,
    };
  }
  // Prices of the real coins are in their pool's quote coin (SOL, one in USDT), not in this chain's native coin.
  var QUOTES = {
    SOL: { address: "So11111111111111111111111111111111111111112", symbol: "SOL", decimals: 9 },
    USDT: { address: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", symbol: "USDT", decimals: 6 },
    USDC: { address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC", decimals: 6 },
  };
  function toLaunch(t) {
    return {
      token: t.address, creator: t.address, pool: t.pairAddress, name: nm(t), symbol: sym(t), image: t.image || "",
      launchedAt: secs(t) || 0, phase: "graduated", progressBps: 10000, priceEth: usd(t.priceNative) || "0",
      priceUsd: usd(t.priceUsd), mcapUsd: usd(t.marketCap), volume24hEth: usd(t.priceUsd && t.priceNative ? t.volume24h * t.priceNative / t.priceUsd : 0) || "0",
      volume24hUsd: usd(t.volume24h), priceChange24hBps: bps(t.change24h), trades24h: trades(t),
      quote: QUOTES[String(t.quoteSymbol || "").trim()] || QUOTES.SOL, priceQuote: usd(t.priceNative) || "0",
    };
  }
  var SORTS = {
    volume: function (x) { return Number(x.window.volumeUsd || 0); },
    mcap: function (x) { return Number(x.mcapUsd || 0); },
    change: function (x) { return x.window.priceChangeBps == null ? -Infinity : x.window.priceChangeBps; },
    trades: function (x) { return x.window.trades; },
    new: function (x) { return x.createdAt || 0; },
  };
  function page(items, q) {
    var off = Math.max(0, Number(q.get("cursor")) || 0), lim = Math.max(1, Number(q.get("limit")) || 20);
    return { items: items.slice(off, off + lim), nextCursor: off + lim < items.length ? String(off + lim) : null };
  }
  /** Candles along a line through the real prices 24h, 6h, 1h and 5m ago and now (no other price points are known). */
  function priceAt(t, h) {
    var p = t.priceUsd, at = function (c) { return c == null ? null : p / (1 + c / 100); };
    var a = [[24, at(t.change24h)], [6, at(t.change6h)], [1, at(t.change1h)], [5 / 60, at(t.change5m)], [0, p]]
      .filter(function (x) { return x[1] != null && isFinite(x[1]) && x[1] > 0; });
    if (h >= a[0][0]) return a[0][1];
    for (var i = 0; i < a.length - 1; i++) if (h <= a[i][0] && h >= a[i + 1][0]) return a[i][1] + (a[i + 1][1] - a[i][1]) * ((a[i][0] - h) / (a[i][0] - a[i + 1][0]));
    return p;
  }
  var TF = { "1m": 60, "5m": 300, "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
  function candles(t, tf) {
    var sec = TF[tf] || 300, now = Math.floor(Date.now() / 1000);
    var from = Math.max(now - 86400, secs(t) || 0), count = Math.min(300, Math.max(1, Math.ceil((now - from) / sec)));
    var start = Math.floor(now / sec) * sec - (count - 1) * sec, out = [], prev = null;
    var v24 = t.volume24h || 0, v6 = t.volume6h || 0, v1 = t.volume1h || 0;
    var rate = function (h) { return h <= 1 ? v1 : h <= 6 ? Math.max(0, v6 - v1) / 5 : Math.max(0, v24 - v6) / 18; };
    for (var i = 0; i < count; i++) {
      var time = start + i * sec, c = priceAt(t, (now - Math.min(now, time + sec)) / 3600);
      var o = prev == null ? priceAt(t, (now - time) / 3600) : prev;
      out.push({ t: time, o: usd(o), h: usd(Math.max(o, c)), l: usd(Math.min(o, c)), c: usd(c), v: usd(rate((now - time) / 3600) * sec / 3600) });
      prev = c;
    }
    return out;
  }
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var path = url.split("?")[0];
    var route = /\/api\/market\/tokens$/.test(path) ? "list"
      : /\/api\/market\/stats$/.test(path) ? "stats"
      : /\/api\/launches$/.test(path) ? "launches"
      : /\/api\/boards$/.test(path) ? "board"
      : /\/api\/boards\/coin$/.test(path) ? "coin"
      : /\/api\/boards\/candles$/.test(path) ? "boardcandles"
      : /\/api\/market\/ethusd\/candles$/.test(path) ? "ethusd"
      : /\/api\/market\/tokens\/[^/]+$/.test(path) ? "detail"
      : /\/api\/market\/tokens\/[^/]+\/(candles|trades)$/.test(path) ? path.split("/").pop()
      : null;
    if (!route) return apiFetch(input, init);
    return marketReady().then(function (m) {
      if (!m || !m.tokens || !m.tokens.length) return apiFetch(input, init);
      var q = new URL(url, location.origin).searchParams, all = m.tokens;
      var find = function (a) { return all.filter(function (t) { return t.address === a; })[0]; };
      var addr = decodeURIComponent((path.match(/\/api\/market\/tokens\/([^/]+)/) || [])[1] || q.get("token") || "");
      if (route === "list") {
        window.PreviewMarket.label();
        var span = ["5m", "1h", "6h", "24h"].indexOf(q.get("window")) !== -1 ? q.get("window") : "24h";
        var items = all.map(function (t) { return toToken(t, span); });
        var text = (q.get("q") || "").trim().toLowerCase();
        if (text) items = items.filter(function (x) { return (x.name + " " + x.symbol).toLowerCase().indexOf(text) !== -1 || x.token.toLowerCase() === text; });
        var key = SORTS[q.get("sort")] || SORTS.volume;
        items.sort(function (a, b) { return key(b) - key(a); });
        return jsonRes(page(items, q));
      }
      if (route === "stats") {
        var day = Date.now() - 86400000;
        return jsonRes({
          tokens: all.length,
          pairs24h: all.filter(function (t) { return t.pairCreatedAt && t.pairCreatedAt > day; }).length,
          volumeUsd24h: usd(all.reduce(function (s, t) { return s + (t.volume24h || 0); }, 0)),
          trades24h: all.reduce(function (s, t) { return s + trades(t); }, 0),
          ethUsd: null, syncedBlock: null, headBlock: null, backfillDone: true,
        });
      }
      if (route === "launches") {
        window.PreviewMarket.label();
        // Every real coin is past its curve, so the curve phases are empty.
        var ph = q.get("phase"), lt = ph && ph !== "graduated" ? [] : all.map(toLaunch);
        var ltext = (q.get("q") || "").trim().toLowerCase();
        if (ltext) lt = lt.filter(function (x) { return (x.name + " " + x.symbol).toLowerCase().indexOf(ltext) !== -1 || x.token.toLowerCase() === ltext; });
        var lkey = {
          new: function (x) { return x.launchedAt; }, mcap: function (x) { return Number(x.mcapUsd); }, progress: function (x) { return x.progressBps; },
          volume: function (x) { return Number(x.volume24hUsd); }, change: function (x) { return x.priceChange24hBps == null ? -Infinity : x.priceChange24hBps; },
        }[q.get("sort")] || function (x) { return x.launchedAt; };
        lt.sort(function (a, b) { return lkey(b) - lkey(a); });
        return jsonRes(page(lt, q));
      }
      if (route === "board") {
        window.PreviewMarket.label();
        var board = q.get("board"), rows = all.slice();
        // Real coins are past their curve: none is "almost bonded". Migrated means a PumpSwap pool.
        if (board === "bonding") rows = [];
        if (board === "migrated") rows = rows.filter(function (t) { return t.dex === "pumpswap"; });
        rows.sort(function (a, b) { return (b.pairCreatedAt || 0) - (a.pairCreatedAt || 0); });
        return jsonRes(page(rows.map(toBoard), q));
      }
      if (route === "ethusd") return jsonRes({ items: [], ethUsd: null });
      var hit = find(addr);
      if (!hit) return apiFetch(input, init);
      if (route === "coin") return jsonRes(toBoard(hit));
      if (route === "boardcandles") return jsonRes({ items: candles(hit, q.get("tf")), quote: "USD", quoteUsd: null });
      if (route === "detail") return jsonRes(toDetail(hit));
      // Candles are priced in USD here, so the USD rate of the chart's native unit is 1.
      if (route === "candles") return jsonRes({ items: candles(hit, q.get("tf")), ethUsd: "1" });
      return jsonRes({ items: [], nextCursor: null });
    });
  };
})();
