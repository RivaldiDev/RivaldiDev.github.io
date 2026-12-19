// Snapshot of Solana meme coins trending over the last 24 hours, for the launchpad previews.
//
// DexScreener has no "trending" endpoint, so candidates come from its boosted, latest-profile and
// community-takeover lists plus GeckoTerminal's 24h trending Solana pools. Every number is then read
// from DexScreener's pair data and the coins are ranked by 24h volume.
//
// Runs before `astro build`. A failed fetch keeps the previous snapshot and never fails the build.
// The previews refresh these numbers live in the browser (public/previews/_market/market.js).

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, "../public/previews/_market/trending.json");
const SEED = resolve(HERE, "trending-seed.json");
const SOL = "So11111111111111111111111111111111111111112";
const NOT_MEMES = new Set([
  SOL,
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
]);
const KEEP = 24;

async function getJson(url) {
  const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function candidates() {
  const out = [];
  const lists = ["token-boosts/top/v1", "token-boosts/latest/v1", "token-profiles/latest/v1", "community-takeovers/latest/v1"];
  for (const path of lists) {
    try {
      const rows = await getJson(`https://api.dexscreener.com/${path}`);
      for (const r of rows) if (r.chainId === "solana") out.push(r.tokenAddress);
    } catch (e) {
      console.warn(`[trending] skipped ${path}: ${e.message}`);
    }
  }
  for (const page of [1, 2]) {
    try {
      const d = await getJson(`https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?duration=24h&page=${page}`);
      for (const pool of d.data) out.push(pool.relationships.base_token.data.id.replace(/^solana_/, ""));
    } catch (e) {
      console.warn(`[trending] skipped GeckoTerminal page ${page}: ${e.message}`);
    }
  }
  return [...new Set(out)].filter((a) => !NOT_MEMES.has(a));
}

/** The most liquid pair per base token. */
async function bestPairs(addresses) {
  const best = new Map();
  for (let i = 0; i < addresses.length; i += 30) {
    const pairs = await getJson(`https://api.dexscreener.com/tokens/v1/solana/${addresses.slice(i, i + 30).join(",")}`);
    for (const p of pairs) {
      const a = p.baseToken.address;
      const cur = best.get(a);
      if (!cur || (p.liquidity?.usd ?? 0) > (cur.liquidity?.usd ?? 0)) best.set(a, p);
    }
  }
  return best;
}

function normalize(p, rank) {
  const n = (v) => (v == null || Number.isNaN(Number(v)) ? null : Number(v));
  return {
    rank,
    address: p.baseToken.address,
    pairAddress: p.pairAddress,
    symbol: p.baseToken.symbol,
    name: p.baseToken.name,
    priceUsd: n(p.priceUsd),
    priceNative: n(p.priceNative),
    quoteSymbol: p.quoteToken?.symbol ?? "SOL",
    marketCap: n(p.marketCap ?? p.fdv),
    fdv: n(p.fdv),
    liquidityUsd: n(p.liquidity?.usd),
    volume24h: n(p.volume?.h24),
    volume6h: n(p.volume?.h6),
    volume1h: n(p.volume?.h1),
    change24h: n(p.priceChange?.h24),
    change6h: n(p.priceChange?.h6),
    change1h: n(p.priceChange?.h1),
    change5m: n(p.priceChange?.m5),
    buys24h: n(p.txns?.h24?.buys),
    sells24h: n(p.txns?.h24?.sells),
    image: p.info?.imageUrl ?? null,
    header: p.info?.header ?? null,
    dex: p.dexId,
    url: p.url,
    pairCreatedAt: n(p.pairCreatedAt),
  };
}

async function main() {
  const addrs = await candidates();
  if (addrs.length === 0) throw new Error("no candidates");
  const best = await bestPairs([SOL, ...addrs]);
  const solPair = best.get(SOL);
  const rows = [...best.values()]
    .filter((p) => !NOT_MEMES.has(p.baseToken.address))
    .filter((p) => (p.volume?.h24 ?? 0) > 20_000 && (p.liquidity?.usd ?? 0) > 5_000 && p.priceUsd)
    .sort((a, b) => b.volume.h24 - a.volume.h24)
    .slice(0, KEEP)
    .map((p, i) => normalize(p, i + 1));
  if (rows.length < 6) throw new Error(`only ${rows.length} coins passed the filters`);
  const snapshot = {
    source: "DexScreener",
    window: "24h",
    fetchedAt: new Date().toISOString(),
    solPriceUsd: solPair ? Number(solPair.priceUsd) : null,
    tokens: rows,
  };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(snapshot, null, 1) + "\n");
  console.log(`[trending] ${rows.length} coins, top: ${rows.slice(0, 3).map((r) => r.symbol).join(", ")}`);
}

main().catch(async (e) => {
  // trending.json is build output (gitignored). On a fresh checkout with no network, fall back
  // to the committed seed so the previews still have coins to show.
  const kept = await readFile(OUT, "utf8").then(
    () => "kept the previous snapshot",
    async () => {
      await mkdir(dirname(OUT), { recursive: true });
      await copyFile(SEED, OUT);
      return "used the committed seed";
    }
  );
  console.warn(`[trending] ${e.message}; ${kept}`);
});
