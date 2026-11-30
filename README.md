# CMC Pulse — Crypto Market Screener & AI Research Assistant

**Build with CMC: API Hackathon (DoraHacks) — Round 2**
Deadline: **9 Des 2026, 23:59 UTC** • Solo • Gratis • Track: Markets & Trading Tools + AI Agents & Automation
Peserta: Fahmi Harun — `fahmihackthon` / `fahmihackthon-dev`

## Masalah
Trader dan peneliti kripto butuh jawaban cepat: koin apa yang sedang naik, mana yang likuid, dan apa artinya — tanpa membuka 10 tab dan tanpa membayar terminal mahal.

## Solusi
Web app statis (tanpa server, tanpa backend) yang membaca **CoinMarketCap API** dan mengubahnya menjadi screener + riset:

| Fitur | Cara kerja |
|---|---|
| **Dashboard Top 20** | `GET /v1/cryptocurrency/listings/latest?limit=20&convert=USD` — harga, % 24j/7h, volume, market cap |
| **Screener / filter** | Cari nama/simbol, Top Gainers, Top Losers, Market Cap > $10B, Watchlist saja |
| **Sort** | Rank, harga, perubahan 24j, volume, market cap |
| **Detail koin** | Klik baris → harga, metrik, grafik 7 hari |
| **Watchlist** | ★ tersimpan di `localStorage`, bisa di-export `.txt` |
| **AI Research Summary** | Template deterministik berbasis data tampil: momentum, volatilitas, likuiditas (volume/mcap), sinyal screener, status watchlist — tanpa API key berbayar |

## Cara dapat CMC API Key (gratis, tanpa kartu kredit)
1. Daftar di https://coinmarketcap.com/api/ → pilih **Startup tier gratis** (akun CMC wajib; email harus sama dengan yang didaftarkan di DoraHacks).
2. Salin API key dari dashboard CMC.
3. Di app, klik **"Masukkan CMC API Key"**, tempel key, klik **Simpan & Muat Data Live**. Key hanya tersimpan di `localStorage` browser kamu.
   - Alternatif: salin `config.example.js` → `config.js` dan isi `CMC_API_KEY` di sana (`config.js` di-`.gitignore`).
   - Alternatif: isi `.env` dari `.env.example` bila memakai proxy sendiri (lihat bawah).

## Mode Live vs Sample — transparansi
- Badge di atas app selalu jujur: **● LIVE — CoinMarketCap API** atau **SAMPLE DATA**.
- Jika key kosong atau fetch gagal, app memakai data sample lokal (20 koin, snapshot ilustratif 30 Nov 2026) dan menampilkan alasannya. **Tidak ada data sample yang diklaim sebagai live.**
- Kenapa fetch bisa gagal dari browser? Endpoint CMC membatasi CORS untuk panggilan langsung dari browser. Solusi untuk demo live penuh: jalankan proxy kecil (misal 15 baris Node/Cloudflare Worker yang meneruskan request + header `X-CMC_PRO_API_KEY`), atau buka app dari `localhost` dengan ekstensi CORS dimatikan hanya saat demo. Kode bukti real API call ada di `app.js → fetchLiveData()` — endpoint, header, dan mapping responsnya lengkap.

## Menjalankan lokal
```bash
cd cmc-pulse
python3 -m http.server 8000
# buka http://localhost:8000
```
Tanpa build step, tanpa dependensi, tanpa `npm install`.

## Deploy (gratis)
GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/(root)`. Sama seperti repo hackathon Fahmi sebelumnya.

## Struktur
```
index.html          # UI: dashboard, screener, detail, AI panel, watchlist
styles.css          # tema gelap/terang, responsif
app.js              # logika: fetch CMC, fallback sample, screener, AI summary, watchlist
config.example.js   # template key (salin jadi config.js)
config.js           # placeholder lokal, di-gitignore
.env.example        # template .env (opsional, untuk proxy)
.gitignore          # .env, config.js, *.key tidak pernah ter-commit
PUSH.md             # instruksi buat repo + push + Pages
```

## Keamanan
- **Tidak ada API key di repo.** `config.js` dan `.env` ada di `.gitignore`; key dari UI hanya di `localStorage`.
- Jangan commit key ke repo publik — DoraHacks mengurangi skor code quality bila key bocor.

## Yang masih butuh key CMC asli
- Data **live** Top 20 (harga/volume/market cap real-time). Tanpa key, demo jalan penuh di mode sample — semua fitur (screener, detail, watchlist, AI summary) tetap berfungsi dan konsisten.
- Untuk submission DoraHacks: wajib posting publik di X dengan link submission + video demo + hashtag `#BuildwithCMC`, lalu tempel URL posting ke form submission, dan repo GitHub publik wajib.

## Bukan saran investasi
Ringkasan AI adalah template berbasis data, bukan rekomendasi beli/jual.
