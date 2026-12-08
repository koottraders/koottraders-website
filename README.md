# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS website built with Next.js 15, TypeScript, and the App Router. The original responsive design stylesheet is retained in styles.css and imported by app/globals.css.

## Local development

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

## Live FRED macro indicators via KOOTTRADERS Worker

The workspace uses the deployed KOOTTRADERS Cloudflare Worker as the only FRED API gateway:

- Worker base URL: https://koottraders.koottraders.workers.dev
- Macro endpoint: https://koottraders.koottraders.workers.dev/api/macro
- Health endpoint: https://koottraders.koottraders.workers.dev/api/health

Verified on 2026-12-08: the health endpoint returned `ok: true` and `fred_key_configured: true`; the macro endpoint returned `source: FRED`, `status: connected`, and four connected summary metrics. The Worker source returns `Cache-Control: no-store` on this route and returns HTTP 200 when at least one approved summary metric is connected, otherwise HTTP 502. The browser sends requests only to the Worker endpoint, with `cache: "no-store"`; the FRED API key remains a Worker secret and is never included in this repository or browser code.

The website parser allowlists only these eight series: DFF, CPIAUCSL (displayed as year-over-year CPI inflation derived by the Worker), UNRATE, DGS10, DGS2, DFII10, T5YIE, and T10YIE. It ignores every other field in the Worker response, including SP500. Each tile links to its official FRED series page. Observations with invalid dates/values, missing fields, or series-specific stale dates are omitted. The whole response is treated as unavailable if the Worker retrieval timestamp is missing, future-dated, or more than 15 minutes old; failed requests clear the panel rather than retaining prior values. Monthly CPI has a 120-day observation age allowance to accommodate release cadence; daily Treasury/rate series have a 10-day allowance and monthly unemployment has a 60-day allowance.

The live panel is separate from the ECB and Eurostat build-time snapshots, which remain unchanged. The website does not call FRED directly, does not store FRED observations in static JSON, and does not request or display SP500.

## Market-data licensing boundary

The S&P 500 series (FRED series `SP500`) is marked **Copyrighted: Pre-Approval Required**. FRED identifies S&P Dow Jones Indices LLC as the source and states that third-party copyrighted series may not be used beyond personal use without permission from the rights holder. Public access to a FRED page or CSV download does not grant redistribution rights. This repository therefore does not fetch, store, or display SP500 data. No replacement market series is included without verified public redistribution terms.

Official series and copyright notice: https://fred.stlouisfed.org/series/SP500
FRED terms of use: https://fred.stlouisfed.org/legal/terms/
FRED usage FAQ: https://fred.stlouisfed.org/legal/

## GitHub Pages

The Pages workflow builds and verifies main and feature branches, including pull requests targeting main. Only main uploads a Pages artifact and deploys it. The Next.js basePath behavior remains unchanged.

## Production boundaries

The workspace remains a preview. Authentication, broker connectivity, trading/execution, portfolio services, CRM, and AI integrations remain unavailable/disabled. ECB and Eurostat data are dated statistical references only; they are not live feeds, executable quotes, investment signals, or broker data. No API keys, credentials, dependencies, or paid services are required or introduced.
