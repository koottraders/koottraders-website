# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS application built with Next.js 15, TypeScript, and the App Router. The public website, Pro Dashboard, data workspace, and all research modules share one root application layout, responsive navigation, typography, colour tokens, and component styling. Dashboard functionality and existing routes remain within the same application; no second website or separate deployment is required. The shared design tokens and public-site stylesheet are imported through app/globals.css.

## Local development

The shared header is rendered once by the root layout on every route. The dashboard uses the same visual tokens and typography, with a compact secondary module navigation for its existing research routes. Run `npm run dev` and open `http://localhost:3000/`, `http://localhost:3000/dashboard`, or `http://localhost:3000/workspace` to inspect the unified application. GitHub Pages project-site links use Next.js routing so the repository base path is preserved.

The Pro Dashboard remains a preview, not a production trading terminal. Its charts and sample metrics are illustrative and must not be interpreted as live market data.

### Professional dashboard routes

- `/dashboard` — overview
- `/dashboard/intelligence` — intelligence
- `/dashboard/scanner` — scanner
- `/dashboard/charts` — charts
- `/dashboard/journal` — journal
- `/dashboard/reports` — reports
- `/dashboard/macro` — macro
- `/dashboard/calendar` — calendar
- `/dashboard/news` — news
- `/dashboard/risk` — risk
- `/dashboard/positioning` — positioning
- `/dashboard/bots` — bots
- `/dashboard/system` — system status
- `/dashboard/users` — user administration

All dashboard metrics and charts are illustrative previews, not live, verified, or provider-connected data. Authentication, broker connections, trading and execution, AI, bot controls, CRM, and private administration are disabled.

- Node.js 22+
- npm install
- npm run dev
- npm test
- npm run typecheck
- npm run build

The production build runs best-effort build-time snapshots for ECB reference FX and Eurostat annual-average HICP. They write public/data/ecb-reference-fx.json and public/data/eurostat-hicp-ea20.json. The browser never calls any of these provider APIs. Each script writes an explicit unavailable snapshot before requesting data and overwrites it on failure, so stale values cannot survive a failed fetch. Provider outages do not block the static site build.

## ECB reference FX snapshot

The snapshot requests the ECB EXR daily spot reference series for USD, GBP, CHF, JPY, CAD, and AUD, quoted as units of the foreign currency per 1 EUR. It records source, exact request URL, dataset, units, observation date(s), build generation time, and each observation.

The /workspace page labels these values Reference—not live, shows per-currency observation dates and source provenance, and displays an unavailable state instead of fabricated values when the build-time request fails. It is a static build snapshot and does not refresh in the browser.

Official source: https://data.ecb.europa.eu/help/api/data-examples

## Eurostat HICP annual-average snapshot

The build-time snapshot reads the public Eurostat JSON-stat API for dataset prc_hicp_aind, filtered to geo=EA20, coicop=CP00, and unit=INX_A_AVG (annual average index). The parser discovers dimension positions by dimension name and flattens coordinates using the response's declared dimension sizes, so it does not depend on a fixed dimension order. It selects the latest valid observation and records the source, exact URL, dataset, geography, COICOP aggregate, unit, observation date, observation status, and build timestamp.

The /workspace section is read-only and clearly identifies the value as a dated statistical reference—not live data, a current inflation estimate, or a trading signal. A provisional/flagged latest observation is marked partial. A failed request or a response without a valid observation writes an unavailable snapshot with no value. No browser-side Eurostat request is made.

Official source: https://ec.europa.eu/eurostat/web/main/data/database

## Market-data licensing boundary

The S&P 500 series (FRED series `SP500`) is marked **Copyrighted: Pre-Approval Required**. FRED identifies S&P Dow Jones Indices LLC as the source and states that third-party copyrighted series may not be used beyond personal use without permission from the rights holder. Public access to a FRED page or CSV download does not grant redistribution rights. This repository therefore does not fetch, store, or display SP500 data. No replacement market series is included without verified public redistribution terms.

Official series and copyright notice: https://fred.stlouisfed.org/series/SP500
FRED terms of use: https://fred.stlouisfed.org/legal/terms/
FRED usage FAQ: https://fred.stlouisfed.org/legal/

## GitHub Pages

The Pages workflow builds and verifies main and feature branches, including pull requests targeting main. Only main uploads a Pages artifact and deploys it. The Next.js basePath behavior remains unchanged.

## Production boundaries

The workspace remains a preview. Authentication, broker connectivity, trading/execution, portfolio services, CRM, and AI integrations remain unavailable/disabled. ECB and Eurostat data are dated statistical references only; they are not live feeds, executable quotes, investment signals, or broker data. No API keys, credentials, dependencies, or paid services are required or introduced.
