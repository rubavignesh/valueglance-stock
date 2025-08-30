// --- File: README.md ---
# StockDash — Stock Price Dashboard (React + Tailwind)


A clean, responsive stock dashboard built with **React + TypeScript + Tailwind + Vite**. It fetches real-time quotes from **Twelve Data** (uses `demo` key by default) and displays them in a sortable table. Click any row to view a 90‑day mini chart.


https://user-images.githubusercontent.com/placeholder/screenshot.png


## ✨ Features
- Realtime quotes table (symbol, price, change %) ✅
- Responsive Tailwind UI with soft shadows and chips ✅
- Loading overlay and inline error handling ✅
- Add/remove tickers; persisted to localStorage ✅
- Sort by symbol/price/change% ✅
- 90‑day area chart in a modal (Recharts) ✅
- Auto‑refresh (15s/30s/60s/off) ✅


## 🧰 Tech
- React 18 + TypeScript + Vite
- Tailwind CSS
- Recharts (charts)
- Twelve Data API (`/quote`, `/time_series`)


## 🔧 Setup (Local)
```bash
pnpm i # or npm i / yarn
cp .env.example .env # (optional) put your own Twelve Data key
pnpm dev # http://localhost:5173
```


> By default, the app uses `apikey=demo` which works for trial symbols per Twelve Data’s docs. Replace with your own key for reliability/rate limits.


## 🚀 Deploy
### Vercel (recommended)
1. Push this repo to GitHub.
2. Create a new Vercel project from the repo.
3. Add env var `VITE_TWELVEDATA_API_KEY` (can be `demo` to start).
4. Deploy. (Framework: **Vite**)


### Netlify
- New site → Import repo → Build command `vite build` → Publish dir `dist` → Add env var.


### GitHub Pages
```bash
pnpm build
# serve `dist/` with any static hosting (e.g., Pages)
```


## 📦 Submission
1. **Deployed app URL**: _your Vercel/Netlify/Pages link_
2. **GitHub repo link**: _your repository link_
3. **What’s beyond core**: sorting, add/remove watchlist, loading overlay, chart modal, auto‑refresh, local persistence, error states.


## 📝 Notes
- For US equities, free/demo data may be slightly delayed or limited. Bring your own API key in `.env` for best results.
- To switch providers (e.g., Finnhub/Alpha Vantage), adapt `src/lib/api.ts` to map their responses.