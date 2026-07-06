# UES Chiller Maintenance Intelligence — Demo

A pilot demo tool for **Chiller CH-401** at Texas A&M UES. Surfaces 5 years of CMMS work order history with analytics and an evidence-based AI assistant.

## Features

- **Dashboard** — Failures by component/type, PM vs corrective split, yearly trends, repeat issue flags
- **Work Orders** — Searchable, filterable table of all WOs
- **Browse by Component** — Quick history lookup per subsystem (compressor, controls, sensors, etc.)
- **AI Assistant** — Keyword + component matching with WO citations; refuses to guess on low confidence

## Demo Data

**120 work orders** spanning **2015–2025** (10 years) for Trane CVHE Series R Chiller CH-401. Replace `src/data/workOrders.ts` with your cleaned CMMS export to use real data. Regenerate demo data with `node scripts/generate-work-orders.mjs`.

## Run locally

```bash
cd chiller-demo
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Deploy on Vercel

**Option A (recommended):** Import the repo and set **Root Directory** to `chiller-demo`. Vercel will auto-detect Vite.

**Option B:** Deploy from repo root — a root `vercel.json` is included that builds `chiller-demo` automatically.

After deploy, open your `*.vercel.app` URL. If you still see 404, go to Project Settings → General → Root Directory and set it to `chiller-demo`, then redeploy.

## Columns

| Column | Description |
|--------|-------------|
| WO id | Work order identifier |
| date | Entry date |
| failure type | PM, Electrical, Mechanical, Controls, Refrigerant |
| component | Subsystem affected |
| action taken | What was done |
| summary | Narrative description |

## Try the AI Assistant

Example queries:
- "Chiller will not start, loud hum from starter"
- "CHWS temperature sensor reading erratic"
- "High condenser approach temperature"
- "Oil pressure low alarm on startup"

## Next steps (production)

- Import real CMMS CSV/Excel export
- Add labor hours column and analytics
- TAMU SSO authentication
- Scheduled CMMS data refresh
