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
  // ---- Scribble keeps its coins in a built-in list (no API). After the page has hydrated, the coins in
  // that list become the real trending coins, and the patched components (ticker, hero, live launches,
  // explore) render again through this store. Before hydration everything matches the pre-rendered HTML.
  var store = (window.__p2m = {
    v: 0,
    api: null,
    real: {},
    subs: [],
    sub: function (cb) {
      store.subs.push(cb);
      store.start();
      return function () { store.subs = store.subs.filter(function (f) { return f !== cb; }); };
    },
    get: function () { return store.v; },
    server: function () { return 0; },
    register: function (api) { store.api = api; store.start(); },
    started: false,
    start: function () {
      if (store.started || !store.api) return;
      store.started = true;
      var loaded = new Promise(function (resolve) {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", function () { resolve(); }, { once: true });
      }).then(function () {
        // Two frames and a short pause after load: hydration has committed by then.
        return new Promise(function (resolve) {
          requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(resolve, 300); }); });
        });
      });
      Promise.all([marketReady(), loaded]).then(function (r) { store.apply(r[0]); });
    },
    apply: function (m) {
      if (!m || !m.tokens || !m.tokens.length || store.v) return;
      var api = store.api, list = api.list, now = Date.now();
      var real = m.tokens.slice(0, list.length);
      list.length = real.length; // fewer real coins than slots: drop the rest from the lists
      real.forEach(function (t, i) {
        var c = list[i], sym = String(t.symbol || "").trim(), price = Number(t.priceUsd) || 0;
        var born = t.pairCreatedAt || now - 86400000;
        var pts = [];
        for (var h = 23; h >= 0; h--) pts.push(priceAt(t, h));
        Object.assign(c, {
          name: String(t.name || "").trim(),
          ticker: sym,
          image: t.image || null,
          // No logo: the coin's first letter stands in for the sample emoji.
          emoji: t.image ? c.emoji : (Array.from(sym.replace(/[^\p{L}\p{N}]/gu, ""))[0] || "?").toUpperCase(),
          priceUsd: price,
          change24h: Number(t.change24h) || 0,
          marketCap: Number(t.marketCap) || 0,
          volume24h: Number(t.volume24h) || 0,
          // The site runs on its own fixed clock (api.now): keep each coin's real age against that clock.
          createdAt: new Date((api.now || now) - Math.max(0, now - born)).toISOString(),
          // Every real coin is past its bonding curve. Coins from the last three days count as new.
          graduation: 100,
          status: now - born < 3 * 86400000 ? "new" : "graduated",
          description: "On " + (t.dex === "pumpswap" ? "PumpSwap" : t.dex === "raydium" ? "Raydium" : t.dex) + ", Solana. Trending on DexScreener today; it did not launch on Scribble.",
          sparkline: pts,
          socials: {},
        });
        store.real[c.address.toLowerCase()] = c;
      });
      if (api.byTicker) {
        api.byTicker.clear();
        list.forEach(function (c) { api.byTicker.set(c.ticker.toLowerCase(), c); });
      }
      (api.caches || []).forEach(function (cache) { cache.clear(); });
      if (api.stats) api.stats.volume24hUsd = real.reduce(function (sum, t) { return sum + (Number(t.volume24h) || 0); }, 0);
      store.v = 1;
      if (window.PreviewMarket) window.PreviewMarket.label();
      store.subs.slice().forEach(function (cb) { cb(); });
    },
    /** A component that renders again, from scratch, once the real coins are in. */
    wrap: function (React, Comp) {
      return function (props) {
        var v = React.useSyncExternalStore(store.sub, store.get, store.server);
        return React.createElement(Comp, Object.assign({ key: "p2m" + v }, props));
      };
    },
    /** The ticker items are pre-rendered links (/t/<address>): rewrite their text for the real coins. */
    ticker: function (children, jsx) {
      if (!store.v || !Array.isArray(children)) return children;
      return children.map(function (el) {
        el = deref(el);
        var href = el && el.props && el.props.href, mt = typeof href === "string" && href.match(/\/t\/(0x[0-9a-fA-F]{40})/);
        var c = mt && store.real[mt[1].toLowerCase()], kids = c && deref(el.props.children);
        if (!c || !Array.isArray(kids) || kids.length < 4) return el;
        kids = kids.map(deref);
        var up = c.change24h >= 0;
        var avatar = kids[0], pill = kids[3], pk = pill && pill.props && deref(pill.props.children);
        if (Array.isArray(pk)) pk = pk.map(deref);
        var next = [
          !avatar || !avatar.props ? avatar
            : c.image ? withProps(avatar, { children: jsx("img", { src: c.image, alt: "", className: "size-full rounded-full object-cover" }) })
            : withProps(avatar, { children: withProps(deref(avatar.props.children), { children: c.emoji }) }),
          withProps(kids[1], { children: ["$", c.ticker] }),
          withProps(kids[2], { children: "$" + fmtPrice(c.priceUsd) }),
          Array.isArray(pk) && pk.length >= 3
            ? withProps(pill, {
                className: String(pill.props.className || "").replace(/\btint-(up|down)\b/, up ? "tint-up" : "tint-down"),
                children: [withProps(pk[0], { children: up ? "\u25b2" : "\u25bc" }), withProps(pk[1], { children: [up ? "Up" : "Down", " "] }), Math.abs(c.change24h).toFixed(2) + "%"].concat(pk.slice(3)),
              })
            : pill,
        ].concat(kids.slice(4));
        return withProps(el, { title: c.name, children: next });
      });
    },
  });
  /** Server-rendered children can arrive as lazy references: read the element behind one. */
  function deref(x) {
    if (x && typeof x === "object" && x.$$typeof === Symbol.for("react.lazy") && typeof x._init === "function") {
      try { return x._init(x._payload); } catch (e) { return x; }
    }
    return x;
  }
  function withProps(el, extra) {
    if (!el || typeof el !== "object" || !el.props) return el;
    return Object.assign({}, el, { props: Object.assign({}, el.props, extra) });
  }
  function fmtPrice(p) {
    if (!(p > 0)) return "0";
    return p.toFixed(Math.min(14, Math.max(2, 3 - Math.floor(Math.log10(p)))));
  }
  /** Price h hours ago on a line through the real points we have: 24h, 6h, 1h and 5m ago, and now. */
  function priceAt(t, h) {
    var p = Number(t.priceUsd) || 0, at = function (c) { return c == null ? null : p / (1 + c / 100); };
    var a = [[24, at(t.change24h)], [6, at(t.change6h)], [1, at(t.change1h)], [5 / 60, at(t.change5m)], [0, p]]
      .filter(function (x) { return x[1] != null && isFinite(x[1]) && x[1] > 0; });
    if (!a.length) return p;
    if (h >= a[0][0]) return a[0][1];
    for (var i = 0; i < a.length - 1; i++) if (h <= a[i][0] && h >= a[i + 1][0]) return a[i][1] + (a[i + 1][1] - a[i][1]) * ((a[i][0] - h) / (a[i][0] - a[i + 1][0]));
    return p;
  }
})();
