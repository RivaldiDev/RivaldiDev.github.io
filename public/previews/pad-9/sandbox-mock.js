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
    if (low.indexOf("/api/pairs") !== -1) {
      return Promise.resolve(jsonRes({
        ok: true,
        pairs: [
          { mint: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Solana", decimals: 9, raiseRaw: "85000000000", tradeFeeRate: "2500", enabled: true },
          { mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC", name: "USD Coin", decimals: 6, raiseRaw: "12000000000", tradeFeeRate: "2500", enabled: true },
          { mint: "3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh", symbol: "WBTC", name: "Wrapped BTC", decimals: 8, raiseRaw: "15000000", tradeFeeRate: "2500", enabled: true },
        ],
      }));
    }
    if (low.indexOf("/api/platform") !== -1) {
      return Promise.resolve(jsonRes({ ok: true, feeRate: "2500", creatorFeeRate: "5000", tradeFeeRate: "2500", feeBps: 100, creatorBps: 50, platformFeeBps: 50, ready: true, cluster: "devnet", supply: "1000000000000000000" }));
    }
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

  var QUOTE_MINTS = {
    SOL: "So11111111111111111111111111111111111111112",
    USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  };
  function usd(n) {
    if (!(n > 0)) return "$0";
    var units = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
    for (var i = 0; i < units.length; i++) if (n >= units[i][0]) return "$" + (n / units[i][0]).toFixed(2).replace(/\.?0+$/, "") + units[i][1];
    return "$" + n.toFixed(n < 1 ? 4 : 2);
  }
  function realCoin(t) {
    var q = t.quoteSymbol || "SOL";
    var ch = t.change24h;
    var parts = ["mcap " + usd(t.marketCap), "24h vol " + usd(t.volume24h)];
    if (ch != null && isFinite(ch)) parts.push("24h " + (ch > 0 ? "+" : "") + ch.toFixed(Math.abs(ch) < 10 ? 1 : 0) + "%");
    return {
      mint: t.address,
      symbol: String(t.symbol || "").trim(),
      name: String(t.name || "").trim(),
      image: t.image || null,
      pair: { mint: QUOTE_MINTS[q] || QUOTE_MINTS.SOL, symbol: q },
      taxBps: 0,
      progress: 100,
      status: "graduated",
      stats: parts.join(" \u00b7 "),
      marketCap: t.marketCap,
      volume24h: t.volume24h,
      change24h: t.change24h,
      createdAt: t.pairCreatedAt ? Math.floor(t.pairCreatedAt / 1000) : null,
    };
  }

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("dexscreener.com") !== -1 || url.indexOf("/previews/_market/") !== -1) return origFetch(input, init);
    var isApi = url.indexOf("/api/") !== -1 || url.indexOf("/v1/") !== -1;
    if (!isApi) return realFetch(input, init);
    return marketReady().then(function (m) {
      var low = url.toLowerCase();
      // Coin list: the real trending coins in the shape /coins reads ({ mint, pair: { mint, symbol }, status, ... }).
      if (m && m.tokens && m.tokens.length && /\/api\/coins\/?(\?|$)/.test(low)) {
        window.PreviewMarket.label();
        return jsonRes({ ok: true, coins: m.tokens.map(realCoin) });
      }
      if (m && (low.indexOf("candle") !== -1 || low.indexOf("chart") !== -1 || low.indexOf("ohlc") !== -1)) {
        var hit = DEMO_TOKENS.filter(function (t) { return url.indexOf(t.mint) !== -1 || url.indexOf(t.id + "/") !== -1 || url.indexOf(t.id + "?") !== -1; })[0] || DEMO_TOKENS[0];
        var c = makeCandles(hit.priceUsd || 0.0142);
        return jsonRes({ candles: c, data: c });
      }
      return realFetch(input, init);
    });
  };
})();
