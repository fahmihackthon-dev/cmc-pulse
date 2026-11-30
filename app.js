// CMC Pulse — client-side only. No backend, no paid API.
// Live path: fetchLiveData() calls CoinMarketCap listings/latest with the
// user's own key (proof of real API use). Fallback: SAMPLE_COINS below,
// clearly labelled SAMPLE in the UI. Never claim sample data is live.
'use strict';

// ---- Sample data (illustrative, 30 Nov 2026 snapshot style; NOT live prices) ----
const SAMPLE_COINS = [
  {rank:1, symbol:'BTC', name:'Bitcoin', price:97432.10, change24h:2.31, change7d:5.12, volume24h:38200000000, mcap:1923000000000, spark:[92000,93500,94800,93100,95200,96800,97432]},
  {rank:2, symbol:'ETH', name:'Ethereum', price:3421.55, change24h:1.84, change7d:3.40, volume24h:21400000000, mcap:412000000000, spark:[3250,3300,3380,3290,3360,3410,3421]},
  {rank:3, symbol:'USDT', name:'Tether', price:1.00, change24h:0.01, change7d:-0.02, volume24h:68000000000, mcap:138000000000, spark:[1,1,1,1,1,1,1]},
  {rank:4, symbol:'BNB', name:'BNB', price:692.40, change24h:-0.62, change7d:1.10, volume24h:1900000000, mcap:101000000000, spark:[680,688,695,690,685,691,692]},
  {rank:5, symbol:'SOL', name:'Solana', price:238.75, change24h:4.52, change7d:9.80, volume24h:5200000000, mcap:115000000000, spark:[210,218,225,220,230,235,238]},
  {rank:6, symbol:'USDC', name:'USD Coin', price:1.00, change24h:0.00, change7d:0.01, volume24h:9400000000, mcap:41000000000, spark:[1,1,1,1,1,1,1]},
  {rank:7, symbol:'XRP', name:'XRP', price:2.41, change24h:-1.20, change7d:2.30, volume24h:3800000000, mcap:138000000000, spark:[2.30,2.35,2.42,2.38,2.44,2.43,2.41]},
  {rank:8, symbol:'DOGE', name:'Dogecoin', price:0.312, change24h:6.10, change7d:12.40, volume24h:4200000000, mcap:46000000000, spark:[0.27,0.28,0.29,0.28,0.30,0.31,0.312]},
  {rank:9, symbol:'ADA', name:'Cardano', price:0.98, change24h:0.95, change7d:-1.50, volume24h:1100000000, mcap:35000000000, spark:[0.95,0.97,1.00,0.98,0.96,0.97,0.98]},
  {rank:10, symbol:'TRX', name:'TRON', price:0.268, change24h:0.42, change7d:0.80, volume24h:900000000, mcap:23000000000, spark:[0.26,0.265,0.27,0.268,0.266,0.267,0.268]},
  {rank:11, symbol:'AVAX', name:'Avalanche', price:41.20, change24h:3.30, change7d:6.10, volume24h:800000000, mcap:17000000000, spark:[38,39,40,39.5,40.5,41,41.2]},
  {rank:12, symbol:'LINK', name:'Chainlink', price:22.85, change24h:-2.10, change7d:4.20, volume24h:950000000, mcap:14000000000, spark:[21,22,23,22.5,23.2,23,22.85]},
  {rank:13, symbol:'DOT', name:'Polkadot', price:8.92, change24h:1.10, change7d:-0.90, volume24h:420000000, mcap:13000000000, spark:[8.6,8.8,9.0,8.9,8.85,8.9,8.92]},
  {rank:14, symbol:'MATIC', name:'Polygon', price:0.54, change24h:-0.80, change7d:-3.20, volume24h:380000000, mcap:5000000000, spark:[0.56,0.55,0.54,0.55,0.53,0.54,0.54]},
  {rank:15, symbol:'LTC', name:'Litecoin', price:112.40, change24h:2.00, change7d:3.60, volume24h:700000000, mcap:8400000000, spark:[106,108,110,109,111,112,112.4]},
  {rank:16, symbol:'NEAR', name:'NEAR Protocol', price:5.62, change24h:5.40, change7d:8.90, volume24h:620000000, mcap:6800000000, spark:[5.0,5.2,5.4,5.3,5.5,5.6,5.62]},
  {rank:17, symbol:'ATOM', name:'Cosmos', price:7.85, change24h:-1.40, change7d:-2.10, volume24h:310000000, mcap:3100000000, spark:[8.0,7.95,7.9,7.88,7.86,7.84,7.85]},
  {rank:18, symbol:'UNI', name:'Uniswap', price:13.48, change24h:0.70, change7d:1.90, volume24h:280000000, mcap:8100000000, spark:[13.0,13.2,13.5,13.3,13.4,13.45,13.48]},
  {rank:19, symbol:'APT', name:'Aptos', price:11.25, change24h:3.90, change7d:7.20, volume24h:340000000, mcap:6300000000, spark:[10.2,10.6,10.9,10.8,11.0,11.2,11.25]},
  {rank:20, symbol:'ARB', name:'Arbitrum', price:0.78, change24h:-3.10, change7d:-5.40, volume24h:290000000, mcap:3300000000, spark:[0.82,0.81,0.80,0.79,0.78,0.78,0.78]},
];

const $ = (id) => document.getElementById(id);
const fmtUSD = (n) => n >= 1000 ? '$' + n.toLocaleString('en-US', {maximumFractionDigits: 2}) : n >= 1 ? '$' + n.toFixed(2) : '$' + n.toFixed(3);
const fmtBig = (n) => n >= 1e12 ? '$' + (n / 1e12).toFixed(2) + 'T' : n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B' : '$' + (n / 1e6).toFixed(0) + 'M';
const fmtPct = (n) => (n >= 0 ? '+' : '') + n.toFixed(2) + '%';

let coins = [...SAMPLE_COINS];
let mode = 'sample'; // 'sample' | 'live'
let watchlist = JSON.parse(localStorage.getItem('cmc_watchlist') || '[]');
let selected = null;

function getKey() {
  return (window.CMC_CONFIG && window.CMC_CONFIG.CMC_API_KEY && window.CMC_CONFIG.CMC_API_KEY !== 'PASTE_YOUR_KEY_HERE')
    ? window.CMC_CONFIG.CMC_API_KEY
    : (localStorage.getItem('cmc_api_key') || '');
}

// Real CMC API call — GET /v1/cryptocurrency/listings/latest
// Docs: https://coinmarketcap.com/api/documentation/v1/#operation/getV1CryptocurrencyListingsLatest
async function fetchLiveData() {
  const key = getKey();
  if (!key) return { ok: false, reason: 'Tidak ada API key — isi key di panel atas atau buat config.js dari config.example.js.' };
  try {
    const res = await fetch('https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=20&convert=USD', {
      headers: { 'X-CMC_PRO_API_KEY': key, 'Accept': 'application/json' },
    });
    if (!res.ok) return { ok: false, reason: 'CMC API menolak request (HTTP ' + res.status + '). Periksa key / kuota Startup tier.' };
    const json = await res.json();
    const mapped = (json.data || []).map((d, i) => ({
      rank: d.cmc_rank || i + 1, symbol: d.symbol, name: d.name,
      price: d.quote.USD.price, change24h: d.quote.USD.percent_change_24h,
      change7d: d.quote.USD.percent_change_7d, volume24h: d.quote.USD.volume_24h,
      mcap: d.quote.USD.market_cap, spark: SAMPLE_COINS[i] ? SAMPLE_COINS[i].spark : [d.quote.USD.price],
    }));
    if (!mapped.length) return { ok: false, reason: 'CMC mengembalikan data kosong.' };
    coins = mapped; mode = 'live'; return { ok: true };
  } catch (e) {
    return { ok: false, reason: 'Fetch ke CMC gagal dari browser (' + (e.message || 'network/CORS') + '). CMC membatasi CORS — pakai proxy kecil (lihat README) atau mode sample.' };
  }
}

function setBadge() {
  const b = $('dataBadge');
  if (mode === 'live') { b.textContent = '● LIVE — CoinMarketCap API'; b.className = 'badge live'; }
  else { b.textContent = 'SAMPLE DATA — demo tanpa API key'; b.className = 'badge sample'; }
}

function filteredCoins() {
  const q = ($('searchInput').value || '').trim().toLowerCase();
  const f = $('filterSelect').value;
  let list = coins.filter(c => !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q));
  if (f === 'gainers') list = list.filter(c => c.change24h > 0);
  if (f === 'losers') list = list.filter(c => c.change24h < 0);
  if (f === 'watchlist') list = list.filter(c => watchlist.includes(c.symbol));
  if (f === 'large') list = list.filter(c => c.mcap > 10e9);
  const s = $('sortSelect').value;
  const by = { 'price-desc': (a, b) => b.price - a.price, 'change-desc': (a, b) => b.change24h - a.change24h, 'change-asc': (a, b) => a.change24h - b.change24h, 'volume-desc': (a, b) => b.volume24h - a.volume24h, 'mcap-desc': (a, b) => b.mcap - a.mcap, 'rank': (a, b) => a.rank - b.rank };
  return list.sort(by[s] || by.rank);
}

function renderStats() {
  const total = coins.reduce((s, c) => s + c.mcap, 0);
  const btc = coins.find(c => c.symbol === 'BTC');
  const gainers = coins.filter(c => c.change24h > 0).length;
  const avg = coins.reduce((s, c) => s + c.change24h, 0) / coins.length;
  $('marketStats').innerHTML =
    `<div class="stat"><b>${fmtBig(total)}</b><span>Total Market Cap (Top 20)</span></div>` +
    `<div class="stat"><b>${btc ? (btc.mcap / total * 100).toFixed(1) + '%' : '—'}</b><span>Dominasi BTC (Top 20)</span></div>` +
    `<div class="stat"><b>${gainers} / ${coins.length}</b><span>Koin naik 24j</span></div>` +
    `<div class="stat"><b class="${avg >= 0 ? 'up' : 'down'}">${fmtPct(avg)}</b><span>Rata-rata perubahan 24j</span></div>`;
}

function renderTable() {
  const list = filteredCoins();
  $('coinCount').textContent = `(${list.length} ditampilkan)`;
  $('emptyMsg').hidden = list.length > 0;
  $('coinTable').innerHTML = list.map(c => `<tr data-symbol="${c.symbol}">
    <td>${c.rank}</td><td><strong>${c.symbol}</strong><br><span class="muted">${c.name}</span></td>
    <td>${fmtUSD(c.price)}</td><td class="${c.change24h >= 0 ? 'up' : 'down'}">${fmtPct(c.change24h)}</td>
    <td class="${c.change7d >= 0 ? 'up' : 'down'}">${fmtPct(c.change7d)}</td>
    <td>${fmtBig(c.volume24h)}</td><td>${fmtBig(c.mcap)}</td>
    <td><button class="star ${watchlist.includes(c.symbol) ? '' : 'off'}" data-star="${c.symbol}" aria-label="Watchlist ${c.symbol}">${watchlist.includes(c.symbol) ? '★' : '☆'}</button></td></tr>`).join('');
  document.querySelectorAll('#coinTable tr').forEach(tr => tr.addEventListener('click', (e) => {
    if (e.target.dataset.star) return; // star handled separately
    selectCoin(tr.dataset.symbol);
  }));
  document.querySelectorAll('[data-star]').forEach(btn => btn.addEventListener('click', (e) => {
    e.stopPropagation(); toggleWatch(btn.dataset.star);
  }));
}

function renderWatchlist() {
  const items = coins.filter(c => watchlist.includes(c.symbol));
  $('watchEmpty').hidden = items.length > 0;
  $('watchlist').innerHTML = items.map(c => `<li><span><strong>${c.symbol}</strong> ${fmtUSD(c.price)}</span><span class="${c.change24h >= 0 ? 'up' : 'down'}">${fmtPct(c.change24h)}</span></li>`).join('');
}

function toggleWatch(symbol) {
  watchlist = watchlist.includes(symbol) ? watchlist.filter(s => s !== symbol) : [...watchlist, symbol];
  localStorage.setItem('cmc_watchlist', JSON.stringify(watchlist));
  renderTable(); renderWatchlist();
}

function aiSummary(c) {
  const total = coins.reduce((s, x) => s + x.mcap, 0);
  const dom = (c.mcap / total * 100).toFixed(2);
  const volRatio = (c.volume24h / c.mcap * 100).toFixed(1);
  const momentum = c.change24h > 3 ? 'momentum bullish kuat' : c.change24h > 0 ? 'momentum positif moderat' : c.change24h > -3 ? 'momentum melemah' : 'momentum bearish kuat';
  const vol = Math.abs(c.change7d) > 8 ? 'volatilitas TINGGI (7h ' + fmtPct(c.change7d) + ')' : Math.abs(c.change7d) > 3 ? 'volatilitas sedang' : 'volatilitas rendah';
  const inWatch = watchlist.includes(c.symbol) ? 'Sudah ada di watchlist kamu.' : 'Belum ada di watchlist — klik ★ untuk memantau.';
  return `AI RESEARCH SUMMARY — ${c.name} (${c.symbol}) [${mode.toUpperCase()} DATA]\n` +
    `Harga: ${fmtUSD(c.price)} | 24j ${fmtPct(c.change24h)} | 7h ${fmtPct(c.change7d)} | Market Cap ${fmtBig(c.mcap)} (${dom}% dari Top 20) | Volume 24j ${fmtBig(c.volume24h)} (${volRatio}% dari market cap).\n` +
    `1) Momentum: ${momentum} — 24j ${fmtPct(c.change24h)}, 7h ${fmtPct(c.change7d)}.\n` +
    `2) Volatilitas: ${vol}.\n` +
    `3) Likuiditas: volume/market-cap ${volRatio}% — ${parseFloat(volRatio) > 5 ? 'likuid, mudah masuk/keluar' : 'likuiditas relatif rendah, waspadai slippage'}.\n` +
    `4) Sinyal screener: ${c.change24h > 0 && c.change7d > 0 ? 'tren naik di 24j DAN 7h — kandidat screener Top Gainers' : c.change24h < 0 && c.change7d < 0 ? 'tren turun di 24j DAN 7h — pantau sebagai Top Losers, jangan kejar harga' : 'tren campuran — tunggu konfirmasi arah'}.\n` +
    `5) Watchlist: ${inWatch}\nBukan saran investasi — ringkasan template berbasis data ${mode === 'live' ? 'live CMC' : 'sample'} di atas.`;
}

function selectCoin(symbol) {
  const c = coins.find(x => x.symbol === symbol); if (!c) return;
  selected = c;
  const min = Math.min(...c.spark), max = Math.max(...c.spark);
  const bars = c.spark.map(v => { const h = max === min ? 50 : 15 + ((v - min) / (max - min)) * 85; return `<div style="flex:1;background:#16c784;height:${h.toFixed(0)}%;min-height:6px;border-radius:3px" title="${fmtUSD(v)}"></div>`; }).join('');
  $('detailBody').innerHTML = `<h4>${c.name} (${c.symbol}) — Rank #${c.rank}</h4>
    <p>Harga: <strong>${fmtUSD(c.price)}</strong> &nbsp; 24j: <span class="${c.change24h >= 0 ? 'up' : 'down'}">${fmtPct(c.change24h)}</span> &nbsp; 7h: <span class="${c.change7d >= 0 ? 'up' : 'down'}">${fmtPct(c.change7d)}</span></p>
    <p>Volume 24j: ${fmtBig(c.volume24h)}<br>Market Cap: ${fmtBig(c.mcap)}</p>
    <p class="muted">Grafik 7 hari (harga ${mode === 'live' ? 'sample sparkline — CMC listings tidak memberi histori' : 'sample'}):</p>
    <div style="display:flex;gap:4px;align-items:flex-end;height:80px">${bars}</div>
    <p><button class="btn primary" id="detailWatchBtn">${watchlist.includes(c.symbol) ? '★ Hapus dari Watchlist' : '☆ Tambah ke Watchlist'}</button></p>`;
  $('aiBody').innerHTML = '<pre style="white-space:pre-wrap;font-family:inherit;margin:0">' + aiSummary(c).replace(/</g, '&lt;') + '</pre>';
  $('copyAiBtn').hidden = false;
  $('detailWatchBtn').addEventListener('click', () => { toggleWatch(c.symbol); selectCoin(c.symbol); });
}

async function loadData() {
  $('keyStatus').textContent = 'Memuat data…';
  const res = await fetchLiveData();
  if (res.ok) { $('keyStatus').textContent = '✓ Data live dari CoinMarketCap API.'; }
  else { coins = [...SAMPLE_COINS]; mode = 'sample'; $('keyStatus').textContent = 'Mode sample: ' + res.reason; }
  setBadge(); renderStats(); renderTable(); renderWatchlist();
  if (selected) selectCoin(selected.symbol);
}

function init() {
  $('searchInput').addEventListener('input', renderTable);
  $('filterSelect').addEventListener('change', renderTable);
  $('sortSelect').addEventListener('change', renderTable);
  $('refreshBtn').addEventListener('click', loadData);
  $('keyBtn').addEventListener('click', () => { $('keyPanel').hidden = !$('keyPanel').hidden; });
  $('themeBtn').addEventListener('click', () => { document.body.classList.toggle('light'); localStorage.setItem('cmc_theme', document.body.classList.contains('light') ? 'light' : 'dark'); });
  if (localStorage.getItem('cmc_theme') === 'light') document.body.classList.add('light');
  $('saveKeyBtn').addEventListener('click', async () => {
    const k = $('apiKeyInput').value.trim();
    if (!k) { $('keyStatus').textContent = 'Tempel key dulu.'; return; }
    localStorage.setItem('cmc_api_key', k); $('apiKeyInput').value = '';
    await loadData();
  });
  $('clearKeyBtn').addEventListener('click', () => { localStorage.removeItem('cmc_api_key'); coins = [...SAMPLE_COINS]; mode = 'sample'; setBadge(); renderStats(); renderTable(); $('keyStatus').textContent = 'Key dihapus — kembali ke mode sample.'; });
  $('copyAiBtn').addEventListener('click', async () => {
    if (!selected) return;
    try { await navigator.clipboard.writeText(aiSummary(selected)); $('copyAiBtn').textContent = '✓ Disalin!'; setTimeout(() => $('copyAiBtn').textContent = 'Salin Ringkasan', 1500); } catch (e) { alert('Salin manual dari panel di atas.'); }
  });
  $('exportBtn').addEventListener('click', () => {
    const lines = ['CMC Pulse — Watchlist (export ' + new Date().toISOString().slice(0, 10) + ')', ...coins.filter(c => watchlist.includes(c.symbol)).map(c => `${c.symbol} — ${c.name}: ${fmtUSD(c.price)} (${fmtPct(c.change24h)} 24j)`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cmc-pulse-watchlist.txt'; a.click();
  });
  loadData();
}
document.addEventListener('DOMContentLoaded', init);
