# Push & Deploy — CMC Pulse

Status: kode lokal siap, repo GitHub BELUM dibuat (jangan buat via API — connector
mengembalikan 403 `Resource not accessible by integration` untuk `create_repository`).

## 1. Buat repo (di browser, ~1 menit)
1. Buka https://github.com/new sambil login sebagai `fahmihackthon-dev`
2. Repository name: `cmc-pulse`
3. Description: `CMC Pulse — Crypto market screener & AI research assistant on CoinMarketCap API. Build with CMC: API Hackathon (DoraHacks).`
4. Public, JANGAN centang "Add a README"
5. Create repository

## 2. Push dari VM
```bash
cd ~/workspace/hackathon/cmc-pulse
git init -b main
git add index.html styles.css app.js README.md PUSH.md config.example.js .env.example .gitignore
# JANGAN add config.js / .env — keduanya di-.gitignore (berisi placeholder, tapi tetap jangan di-push)
git status   # pastikan config.js dan .env TIDAK muncul
git commit -m "feat: CMC Pulse MVP — screener Top 20, watchlist, AI research summary (CoinMarketCap API)"
git remote add origin https://github.com/fahmihackthon-dev/cmc-pulse.git
git push -u origin main
# atau via connector: /opt/hatch/bin/github push_files (berhasil untuk 3 repo sebelumnya
# setelah repo dibuat via browser)
```

## 3. Deploy (GitHub Pages, gratis)
Repo → Settings → Pages → Source: Deploy from a branch → Branch: `main`, Folder: `/(root)` → Save.
Live URL: `https://fahmihackthon-dev.github.io/cmc-pulse/`

## 4. Submission DoraHacks (jangan dilakukan Builder — untuk Submission Agent)
- Daftar di https://dorahacks.io/hackathon/coinmarketcap-api-202611/detail
  (akun CMC API wajib, email sama dengan DoraHacks)
- Isi form: repo GitHub publik + URL live + video demo
- WAJIB posting X publik: link submission DoraHacks + video demo + hashtag `#BuildwithCMC`,
  lalu tempel URL posting ke form submission.
- Deadline: 9 Des 2026, 23:59 UTC
