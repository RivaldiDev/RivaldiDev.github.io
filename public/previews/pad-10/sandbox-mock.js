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

  // ---- Real coins in this site's own shapes: /api/coins (LaunchLab coin rows) and the home page sections ----
  (function () {
    var BASE = "/previews/pad-10/";
    var apiFetch = window.fetch;

    function sym(t) { return String(t.symbol || t.name || "?").trim() || "?"; }
    function nm(t) { return String(t.name || t.symbol || "?").trim() || sym(t); }
    function esc(v) {
      return String(v).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function fmt(n, d) {
      return Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
    }
    function compact(n) {
      n = Number(n || 0);
      var a = Math.abs(n);
      if (a >= 1e9) return { v: n / 1e9, d: 2, s: "B" };
      if (a >= 1e6) return { v: n / 1e6, d: 1, s: "M" };
      if (a >= 1e4) return { v: n / 1e3, d: 1, s: "K" };
      return { v: n, d: 0, s: "" };
    }
    function compactText(n) { var c = compact(n); return fmt(c.v, c.d) + c.s; }
    function pct(n) {
      n = Number(n || 0);
      return (n > 0 ? "+" : n < 0 ? "\u2212" : "") + fmt(Math.abs(n), Math.abs(n) >= 100 ? 0 : 1) + "%";
    }

    /** The trending coins, converted to SOL figures, in the order DexScreener ranks them. */
    function market() {
      return marketReady().then(function (m) {
        if (!m || !m.tokens || !m.tokens.length) return null;
        var sol = Number(m.solPriceUsd) || 0;
        var toSol = function (usd) { return sol ? Number(usd || 0) / sol : 0; };
        var coins = m.tokens.map(function (t) {
          return {
            t: t,
            mint: t.address,
            name: nm(t),
            symbol: sym(t),
            image: t.image || null,
            marketCapSol: Math.round(toSol(t.marketCap) * 10) / 10,
            liquiditySol: Math.round(toSol(t.liquidityUsd) * 10) / 10,
            volumeSol: toSol(t.volume24h),
            change24h: Number(t.change24h || 0),
            trades: (t.buys24h || 0) + (t.sells24h || 0),
            dex: String(t.dex || "dex"),
            launchedAt: t.pairCreatedAt || Date.now() - 86400000,
          };
        });
        return { coins: coins, sol: sol, m: m };
      });
    }
    window.__previewSiteMarket = market;

    /** The coin rows this LaunchLab site's /api/coins returns. Every real coin trades on a DEX pool, so each is graduated. */
    function apiCoins(mk) {
      return mk.coins.map(function (c) {
        return {
          mint: c.mint,
          name: c.name,
          symbol: c.symbol,
          image: c.image,
          creator: c.dex,
          dex: c.dex,
          marketCapSol: c.marketCapSol,
          soldPct: 100,
          graduated: true,
          launchedAt: c.launchedAt,
          featured: false,
          bundle: null,
          taxBps: 0,
          change24h: c.change24h,
          note: "MC " + fmt(c.marketCapSol) + " SOL \u00b7 " + pct(c.change24h) + " 24h",
        };
      });
    }

    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
      if (path === "/api/coins" || path === BASE + "api/coins") {
        return market().then(function (mk) {
          return mk ? jsonRes({ coins: apiCoins(mk) }) : apiFetch(input, init);
        });
      }
      return apiFetch(input, init);
    };

    function hydrated(sel, cb) {
      var tries = 0;
      (function check() {
        var el = document.querySelector(sel);
        if (el && Object.keys(el).some(function (k) { return k.indexOf("__reactFiber") === 0; })) return cb(el);
        if (++tries < 300) setTimeout(check, 50);
      })();
    }

    /** Set a number the page animates from data-count, after the page's own count-up has run. */
    function setCount(el, value, decimals, suffix) {
      if (!el) return;
      el.setAttribute("data-count", String(value));
      if (decimals != null) el.setAttribute("data-decimals", String(decimals));
      if (suffix) el.setAttribute("data-suffix", suffix);
      var text = fmt(value, decimals || 0) + (suffix || "");
      var sr = el.parentNode && el.parentNode.querySelector(".sr-only");
      if (sr) sr.textContent = text;
      var wait = Math.max(0, 2600 - performance.now());
      setTimeout(function () { el.textContent = text; }, wait);
    }

    var helpers = { BASE: BASE, esc: esc, fmt: fmt, pct: pct, compact: compact, compactText: compactText, hydrated: hydrated, setCount: setCount };

    function isHome() {
      var p = location.pathname;
      return p === BASE || p === BASE + "index.html" || p === BASE.slice(0, -1);
    }
    if (!isHome()) return;
    market().then(function (mk) {
      if (!mk) return;
      (function (mk, h) {
      var STAGES = {
        4: { name: "Pillar", art: "stage-4-pillar.svg", when: "The coin graduates to its Raydium pool." },
        5: { name: "Monolith", art: "stage-5-monolith.svg", when: "Market cap reaches 1,000 SOL after graduation." },
      };
      function badge(c) {
        var n = c.marketCapSol >= 1000 ? 5 : 4, s = STAGES[n];
        return '<span class="stage-badge stage-badge--sm" data-n="' + n + '" title="Stage ' + n + ": " + s.name + ". " + h.esc(s.when) + '">' +
          '<img src="' + h.BASE + "brand/stages/" + s.art + '" alt="" width="20" height="20"><span>' + s.name + "</span></span>";
      }
      function avatar(c, size) {
        var inner = c.image
          ? '<img src="' + h.esc(c.image) + '" alt="" width="' + size + '" height="' + size + '" loading="lazy">'
          : '<span class="coin-avatar__letter" style="font-size:' + Math.round(size * 0.42) + 'px" aria-hidden="true">' + h.esc(c.symbol.charAt(0).toUpperCase()) + "</span>";
        return '<span class="coin-avatar" style="width:' + size + "px;height:" + size + 'px">' + inner + "</span>";
      }
      h.hydrated("#main", function () {
        // Hero stats
        var items = document.querySelectorAll(".hero__stats .stats__item");
        var maxMc = mk.coins.slice().sort(function (a, b) { return b.marketCapSol - a.marketCapSol; })[0];
        items.forEach(function (it) {
          var dt = it.querySelector("dt"), dd = it.querySelector("dd");
          if (!dt || !dd) return;
          var label = dt.textContent.trim();
          if (label === "Coins launched") {
            dt.textContent = "Trending coins";
            h.setCount(dd.querySelector("[data-count]"), mk.coins.length, 0);
          } else if (label === "Graduated") {
            h.setCount(dd.querySelector("[data-count]"), mk.coins.length, 0);
          } else if (label === "Top market cap" && maxMc) {
            dd.innerHTML = h.esc(h.compactText(maxMc.marketCapSol)) + ' <span class="stats__unit">SOL \u00b7 $' + h.esc(maxMc.symbol) + "</span>";
          }
        });

        // Deepest floors: six coins by pool liquidity
        var sec = document.querySelector("section.peaks .wrap");
        var empty = sec && sec.querySelector(".empty-slab");
        if (sec && empty) {
          var sample = sec.querySelector(".peaks__sample");
          if (sample) sample.textContent = "Real Solana coins trending over 24h, ranked by the liquidity in their pool.";
          var top = mk.coins.slice().sort(function (a, b) { return b.liquiditySol - a.liquiditySol; }).slice(0, 6);
          var max = top[0].liquiditySol || 1;
          var html = top.map(function (c, i) {
            var hgt = Math.sqrt(c.liquiditySol / max);
            var chgCls = c.change24h >= 0 ? "peak__locked" : "";
            return '<article class="peak slab-card slab-card--' + (i === 0 ? "deep" : "plain") + '" style="--h:' + hgt.toFixed(3) + '" data-mint="' + h.esc(c.mint) + '">' +
              '<div class="peak__top"><span class="peak__rank num">' + (i + 1) + "</span>" + avatar(c, 52) + "</div>" +
              '<h3 class="peak__name">' + h.esc(c.name) + ' <span class="peak__ticker">$' + h.esc(c.symbol) + "</span></h3>" +
              '<dl class="peak__facts">' +
                '<div><dt>Liquidity</dt><dd class="num peak__locked">' + h.fmt(c.liquiditySol) + " SOL</dd></div>" +
                '<div><dt><abbr title="Market cap">MC</abbr></dt><dd class="num">' + h.fmt(c.marketCapSol) + " SOL</dd></div>" +
                '<div><dt>24h</dt><dd class="num ' + chgCls + '">' + h.pct(c.change24h) + "</dd></div>" +
              "</dl>" +
              '<div class="peak__foot">' + badge(c) + '<a class="peak__buy" href="#top" aria-label="Buy ' + h.esc(c.symbol) + '">Buy</a></div>' +
              '<span class="peak__depth" aria-hidden="true"><span style="transform:scaleX(' + hgt.toFixed(3) + ')"></span></span>' +
              "</article>";
          }).join("");
          var row = document.createElement("div");
          row.className = "peaks__row";
          row.setAttribute("style", "--n:" + top.length + ";--n3:3");
          row.innerHTML = html;
          empty.style.display = "none";
          empty.parentNode.insertBefore(row, empty);
        }
      });
    })(mk, helpers);
      if (window.PreviewMarket) window.PreviewMarket.label();
    });
  })();
})();
