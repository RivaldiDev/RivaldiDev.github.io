// Rewrites pad-6 (Bondline) home ticker + "Launching now" rows and the /explore initial page
// with the real trending coins from public/previews/_market/trending.json.
// Edits the RSC payloads (index.txt, __next._full.txt, __next.*.__PAGE__.txt, inline __next_f pushes)
// and the server HTML identically, so hydration sees the same text.
// Usage: node patch-pad6.cjs [--dry]
const fs = require('fs');
const path = require('path');
const ROOT = '/root/portofolio/public/previews';
const PAD = path.join(ROOT, 'pad-6');
const DRY = process.argv.includes('--dry');
const snap = JSON.parse(fs.readFileSync(path.join(ROOT, '_market/trending.json'), 'utf8'));
const SNAP_NOW = Date.parse(snap.fetchedAt);

// ---- site formatters (copied from the site's own module 75379 / 76135) ----
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto', style: 'narrow' });
const UNITS = [['year', 31536e3], ['month', 2592e3], ['day', 86400], ['hour', 3600], ['minute', 60]];
const formatUsd = (e) => Number.isFinite(e) ? (Math.abs(e) >= 1e3 ? `$${compact.format(e)}` : `$${e.toLocaleString('en-US', { maximumFractionDigits: e < 1 ? 4 : 2 })}`) : '–';
const timeAgo = (e, t) => { const i = Math.round((e - t) / 1e3); for (const [u, s] of UNITS) if (Math.abs(i) >= s) return rtf.format(Math.round(i / s), u); return 'just now'; };
const addressColor = (e) => { let t = 0; for (const r of e) t = (31 * t + r.charCodeAt(0)) % 360; return `oklch(0.5 0.06 ${t})`; };

const clean = (s) => String(s || '').trim();
const smallImg = (u) => u ? u.replace(/width=\d+&height=\d+/, 'width=128&height=128') : null;
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const escRsc = (s) => (typeof s === 'string' && s[0] === '$' ? '$' + s : s);

const byRank = snap.tokens.slice().sort((a, b) => a.rank - b.rank);
const byNew = snap.tokens.slice().sort((a, b) => (b.pairCreatedAt || 0) - (a.pairCreatedAt || 0));

/** Explorer token in Bondline's /api/tokens shape (kept in sync with sandbox-mock.js bondlineToken). */
function bondlineToken(t) {
  return {
    mint: t.address, poolId: t.pairAddress, name: clean(t.name), symbol: clean(t.symbol), description: '',
    imageUrl: smallImg(t.image), creator: '', createdAt: t.pairCreatedAt || SNAP_NOW,
    platform: { id: '', name: t.dex === 'pumpswap' ? 'PumpSwap' : t.dex === 'raydium' ? 'Raydium' : clean(t.dex) || 'DEX', web: t.url || '', feeRate: 0, creatorFeeRate: 0 },
    ispad6: false, marketCapUsd: t.marketCap, volumeUsd: t.volume24h, progress: 100, graduated: true,
    raiseTargetSol: 85, supply: 1e9, decimals: 6,
    lock: { rate: 0, amount: 0, allocated: 0, cliffSeconds: 0, unlockSeconds: 0 }, bond: { kind: 'none' }, links: {}, cpmmPoolId: t.pairAddress,
  };
}

// ---- RSC parsing ----
function parseRows(text) {
  const lines = text.split('\n');
  const rows = [];
  for (const line of lines) {
    const m = /^([0-9a-f]*):(.*)$/s.exec(line);
    if (!m || !/^[\[{]/.test(m[2])) { rows.push({ raw: line }); continue; }
    let val; try { val = JSON.parse(m[2]); } catch (e) { rows.push({ raw: line }); continue; }
    rows.push({ id: m[1], val, raw: line });
  }
  return rows;
}
function serializeRows(rows) {
  return rows.map((r) => (r.dirty ? `${r.id}:${JSON.stringify(r.val)}` : r.raw)).join('\n');
}
const isEl = (n) => Array.isArray(n) && n[0] === '$' && typeof n[1] === 'string' && n.length === 4 && n[3] && typeof n[3] === 'object';

/** Walk every element; cb(el, row) */
function eachEl(node, cb, row) {
  if (Array.isArray(node)) { if (isEl(node)) cb(node, row); node.forEach((c) => eachEl(c, cb, row)); }
  else if (node && typeof node === 'object') Object.values(node).forEach((c) => eachEl(c, cb, row));
}

function transformRsc(text, plan) {
  const rows = parseRows(text);
  const byId = {}; rows.forEach((r) => { if (r.id !== undefined && r.val !== undefined) byId[r.id] = r; });
  // "No bond" badge template from this same payload (icon reference ids differ per file)
  let badgeTpl = null;
  rows.forEach((r) => r.val && eachEl(r.val, (el) => {
    if (!badgeTpl && el[3].className === 'hidden sm:block' && JSON.stringify(el[3].children).includes('"No bond"')) badgeTpl = JSON.stringify(el[3].children);
  }));
  let anchors = 0;
  // walk inside an anchor, following $L row refs
  function inner(node, tok, kind, visit) {
    if (typeof node === 'string') {
      const m = /^\$L([0-9a-f]+)$/.exec(node);
      if (m && byId[m[1]] && !visit.has(m[1])) { visit.add(m[1]); byId[m[1]].dirty = true; inner(byId[m[1]].val, tok, kind, visit); }
      return;
    }
    if (Array.isArray(node)) {
      if (isEl(node)) {
        const p = node[3];
        if ('src' in p && 'symbol' in p && 'mint' in p && 'size' in p) { p.src = smallImg(tok.image); p.symbol = clean(tok.symbol); }
        if (p.className === 'truncate font-medium') p.children = escRsc(clean(tok.name));
        if ((p.className === 'font-mono' || p.className === 'font-mono font-medium') && Array.isArray(p.children) && p.children[0] === '$$') p.children = ['$$', escRsc(clean(tok.symbol))];
        if (p.className === 'text-xs text-muted-foreground' && Array.isArray(p.children) && p.children.length === 3) p.children[2] = escRsc(timeAgo(tok.pairCreatedAt || SNAP_NOW, SNAP_NOW));
        if (kind === 'ticker' && p.className === 'tabular text-muted-foreground') p.children = escRsc(formatUsd(tok.marketCap));
        if (kind === 'ticker' && p.className === 'text-muted-foreground' && typeof p.children === 'string') p.children = 'No bond';
        if (kind === 'row' && p.className === 'hidden sm:block') { if (!badgeTpl) throw new Error('no badge template'); p.children = JSON.parse(badgeTpl); }
        if (p.role === 'progressbar') p['aria-valuenow'] = 100;
        if (typeof p.className === 'string' && p.className.includes('origin-left') && p.style) p.style = { transform: 'scaleX(1)' };
        if (p.className === 'tabular text-sm font-semibold') p.children = escRsc(formatUsd(tok.marketCap));
        if (kind === 'row' && p.className === 'text-[0.7rem] text-muted-foreground') p.children = '100%';
      }
      node.forEach((c) => inner(c, tok, kind, visit));
      return;
    }
    if (node && typeof node === 'object') Object.values(node).forEach((c) => inner(c, tok, kind, visit));
  }
  rows.forEach((r) => r.val && eachEl(r.val, (el, row) => {
    const p = el[3];
    const key = el[2];
    if (typeof p.href === 'string' && p.href === '/token/' + key) {
      const kind = /border-r px-6/.test(p.className) ? 'ticker' : /gap-3 px-4 py-3/.test(p.className) ? 'row' : null;
      const tok = kind && plan[kind][key];
      if (!tok) return;
      row.dirty = true; anchors++;
      inner(el, tok, kind, new Set());
    }
    if (p.initialPage && p.initialPage.tokens && plan.explore) {
      p.initialPage = { tokens: plan.explore, nextCursor: null };
      p.initialNow = SNAP_NOW;
      row.dirty = true; anchors++;
    }
  }, r));
  return { text: serializeRows(rows), anchors };
}

// ---- HTML (server markup) ----
function avatarHtml(tok, mint, size, extraClass) {
  const sym = clean(tok.symbol);
  const img = smallImg(tok.image);
  if (img) {
    const cls = extraClass ? `shrink-0 bg-muted object-cover ${extraClass}` : 'shrink-0 rounded-xl bg-muted object-cover';
    return `<img alt="${escHtml(sym + ' logo')}" loading="lazy" width="${size}" height="${size}" decoding="async" data-nimg="1" class="${cls}" style="color:transparent;width:${size}px;height:${size}px" src="${escHtml(img)}"/>`;
  }
  const cls = extraClass ? `flex shrink-0 items-center justify-center font-semibold text-white ${extraClass}` : 'flex shrink-0 items-center justify-center rounded-xl font-semibold text-white';
  return `<span aria-hidden="true" class="${cls}" style="width:${size}px;height:${size}px;background:${addressColor(mint)};font-size:${0.38 * size}px">${escHtml(sym.slice(0, 1).toUpperCase())}</span>`;
}

function transformHtmlMarkup(html, plan) {
  let badgeTpl = /<div class="hidden sm:block">(<span[^>]*>(?:(?!<\/span>).)*No bond<\/span>)<\/div>/s.exec(html);
  badgeTpl = badgeTpl && badgeTpl[1];
  let n = 0;
  const out = html.replace(/<a class="([^"]*)" href="\/previews\/pad-6\/token\/([A-Za-z0-9]+)\/">(.*?)<\/a>/gs, (all, cls, mint, body) => {
    const kind = /border-r px-6/.test(cls) ? 'ticker' : /gap-3 px-4 py-3/.test(cls) ? 'row' : null;
    const tok = kind && plan[kind][mint];
    if (!tok) return all;
    n++;
    const size = kind === 'ticker' ? 22 : 40;
    let b = body.replace(/^(<span aria-hidden="true" class="[^"]*" style="[^"]*">[^<]*<\/span>|<img [^>]*\/>)/, () => avatarHtml(tok, mint, size, kind === 'ticker' ? 'rounded-md' : ''));
    b = b.replace(/<p class="truncate font-medium">[^<]*<\/p>/, () => `<p class="truncate font-medium">${escHtml(clean(tok.name))}</p>`);
    b = b.replace(/(<span class="font-mono(?: font-medium)?">\$<!-- -->)[^<]*(<\/span>)/, (m, a, c) => a + escHtml(clean(tok.symbol)) + c);
    b = b.replace(/(<\/span> · <!-- -->)[^<]*(<\/p>)/, (m, a, c) => a + escHtml(timeAgo(tok.pairCreatedAt || SNAP_NOW, SNAP_NOW)) + c);
    if (kind === 'ticker') {
      b = b.replace(/<span class="tabular text-muted-foreground">[^<]*<\/span>/, () => `<span class="tabular text-muted-foreground">${escHtml(formatUsd(tok.marketCap))}</span>`);
      b = b.replace(/<span class="text-muted-foreground">[^<]*<\/span>$/, '<span class="text-muted-foreground">No bond</span>');
    } else {
      if (!badgeTpl) throw new Error('no html badge template');
      b = b.replace(/<div class="hidden sm:block">.*?<\/span><\/div>/s, () => `<div class="hidden sm:block">${badgeTpl}</div>`);
      b = b.replace(/aria-valuenow="\d+"/, 'aria-valuenow="100"');
      b = b.replace(/style="transform:scaleX\([^)]*\)"/, 'style="transform:scaleX(1)"');
      b = b.replace(/<p class="tabular text-sm font-semibold">[^<]*<\/p><p class="text-\[0\.7rem\] text-muted-foreground">[^<]*<\/p>/, () => `<p class="tabular text-sm font-semibold">${escHtml(formatUsd(tok.marketCap))}</p><p class="text-[0.7rem] text-muted-foreground">100%</p>`);
    }
    return `<a class="${cls}" href="/previews/pad-6/token/${mint}/">${b}</a>`;
  });
  return { html: out, n };
}

const encPush = (s) => JSON.stringify(s).replace(/&/g, '\\u0026').replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function transformHtmlFile(html, plan) {
  // 1. inline flight data
  const re = /<script>self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)<\/script>/g;
  const pushes = [];
  let m;
  while ((m = re.exec(html))) pushes.push({ start: m.index, end: re.lastIndex, raw: m[1], str: JSON.parse(m[1]) });
  pushes.forEach((p) => { if (encPush(p.str) !== p.raw) throw new Error('push encoder mismatch'); });
  const full = pushes.map((p) => p.str).join('');
  const { text, anchors } = transformRsc(full, plan);
  // split back by row counts (pushes end on row boundaries)
  const newLines = text.split('\n');
  let li = 0;
  const newStrs = pushes.map((p) => {
    const cnt = p.str.split('\n').length - 1; // each push ends with \n
    const part = newLines.slice(li, li + cnt).join('\n') + '\n';
    li += cnt;
    return part;
  });
  let outHtml = '';
  let last = 0;
  pushes.forEach((p, i) => { outHtml += html.slice(last, p.start) + `<script>self.__next_f.push([1,${encPush(newStrs[i])}])</script>`; last = p.end; });
  outHtml += html.slice(last);
  // 2. server markup (before the first flight script)
  const cut = outHtml.indexOf('<script>(self.__next_f');
  const r = transformHtmlMarkup(outHtml.slice(0, cut), plan);
  return { html: r.html + outHtml.slice(cut), flight: text, anchors, markup: r.n };
}

// ---- plan: which real coin replaces which sample coin ----
function slotMints(text) {
  const t = [], r = [];
  parseRows(text).forEach((row) => row.val && eachEl(row.val, (el) => {
    const p = el[3];
    if (typeof p.href === 'string' && p.href === '/token/' + el[2]) {
      if (/border-r px-6/.test(p.className) && !t.includes(el[2])) t.push(el[2]);
      if (/gap-3 px-4 py-3/.test(p.className) && !r.includes(el[2])) r.push(el[2]);
    }
  }));
  return { t, r };
}

const home = fs.readFileSync(path.join(PAD, 'index.txt'), 'utf8');
const { t: tickerMints, r: rowMints } = slotMints(home);
console.log('ticker slots', tickerMints.length, 'row slots', rowMints.length);
const plan = { ticker: {}, row: {} };
tickerMints.forEach((m, i) => { plan.ticker[m] = byRank[i % byRank.length]; });
rowMints.forEach((m, i) => { plan.row[m] = byNew[i % byNew.length]; });
const explorePlan = { ticker: {}, row: {}, explore: byNew.map(bondlineToken) };

function write(f, s) { if (!DRY) fs.writeFileSync(f, s); }
function doTxt(rel, p) {
  const f = path.join(PAD, rel);
  const src = fs.readFileSync(f, 'utf8');
  const { text, anchors } = transformRsc(src, p);
  console.log(rel, 'anchors/props patched:', anchors, text === src ? '(unchanged)' : '');
  write(f, text);
  return text;
}
const homeFull = doTxt('index.txt', plan);
const homeFull2 = doTxt('__next._full.txt', plan);
doTxt('__next.__PAGE__.txt', plan);
{
  const f = path.join(PAD, 'index.html');
  const r = transformHtmlFile(fs.readFileSync(f, 'utf8'), plan);
  console.log('index.html flight anchors', r.anchors, 'markup anchors', r.markup, 'flight==index.txt', r.flight === homeFull, homeFull === homeFull2);
  write(f, r.html);
}
const exFull = doTxt('explore/index.txt', explorePlan);
doTxt('explore/__next._full.txt', explorePlan);
doTxt('explore/__next.explore.__PAGE__.txt', explorePlan);
{
  const f = path.join(PAD, 'explore/index.html');
  let html = fs.readFileSync(f, 'utf8');
  const r = transformHtmlFile(html, explorePlan);
  html = r.html;
  if (!html.includes('/previews/pad-6/sandbox-mock.js')) html = html.replace('<head>', '<head><script src="/previews/pad-6/sandbox-mock.js"></script>');
  console.log('explore/index.html flight', r.anchors, 'flight==index.txt', r.flight === exFull);
  write(f, html);
}
