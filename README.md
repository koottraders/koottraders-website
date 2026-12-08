# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS website built with Next.js 15, TypeScript, and the App Router. The original responsive design stylesheet is retained in styles.css and imported by app/globals.css.

## Local development

- Node.js 22+
- npm install
- npm run dev
- npm test
- npm run typecheck
- npm run build

The production build runs best-effort build-time snapshots for ECB reference FX, Eurostat annual-average HICP, and Stooq historical OHLC. They write public/data/ecb-reference-fx.json, public/data/eurostat-hicp-ea20.json, and public/data/stooq-historical-ohlc.json. The browser never calls any of these provider APIs. Each script writes an explicit unavailable snapshot before requesting data and overwrites it on failure, so stale values cannot survive a failed fetch. Provider outages do not block the static site build.

## ECB reference FX snapshot

The snapshot requests the ECB EXR daily spot reference series for USD, GBP, CHF, JPY, CAD, and AUD, quoted as units of the foreign currency per 1 EUR. It records source, exact request URL, dataset, units, observation date(s), build generation time, and each observation.

The /workspace page labels these values Reference—not live, shows per-currency observation dates and source provenance, and displays an unavailable state instead of fabricated values when the build-time request fails. It is a static build snapshot and does not refresh in the browser.

Official source: https://data.ecb.europa.eu/help/api/data-examples

## Eurostat HICP annual-average snapshot

The build-time snapshot reads the public Eurostat JSON-stat API for dataset prc_hicp_aind, filtered to geo=EA20, coicop=CP00, and unit=INX_A_AVG (annual average index). The parser discovers dimension positions by dimension name and flattens coordinates using the response's declared dimension sizes, so it does not depend on a fixed dimension order. It selects the latest valid observation and records the source, exact URL, dataset, geography, COICOP aggregate, unit, observation date, observation status, and build timestamp.

The /workspace section is read-only and clearly identifies the value as a dated statistical reference—not live data, a current inflation estimate, or a trading signal. A provisional/flagged latest observation is marked partial. A failed request or a response without a valid observation writes an unavailable snapshot with no value. No browser-side Eurostat request is made.

Official source: https://ec.europa.eu/eurostat/web/main/data/database

## Stooq historical OHLC snapshot

The build-time adapter requests the public Stooq daily CSV endpoint for the S&P 500 index symbol ^spx. The request is bounded to the most recent 180 calendar days with explicit d1/d2 query parameters. The parser handles UTF-8 BOMs, quoted CSV fields, ascending or descending row order, and case-insensitive headers. It selects the latest dated row and validates all OHLC values and high/low consistency; it does not silently fall back to an older row when the latest dated row is malformed. Up to ten recent valid observations are retained.

The snapshot records the exact bounded source URL, symbol, daily interval, latest observation date, latest OHLC and optional volume, and build timestamp. Missing volume produces a partial status; malformed CSV, missing OHLC, or request failures produce an unavailable snapshot with null latest values and an empty observations array. The snapshot is cleared before each request, so stale data cannot survive provider failures. Stooq is fetched only during the build; the browser never contacts Stooq.

The /workspace section labels the series as delayed/historical reference data, not live prices, executable quotes, broker data, investment advice, or an investment signal. It displays the latest OHLCV values, recent daily observations, provenance, source link, status, and failure message.

Official data request: https://stooq.com/q/d/l/?s=%5Espx&i=d

## GitHub Pages

The Pages workflow builds and verifies main and feature branches, including pull requests targeting main. Only main uploads a Pages artifact and deploys it. The Next.js basePath behavior remains unchanged.

## Production boundaries

The workspace remains a preview. Authentication, broker connectivity, trading/execution, portfolio services, CRM, and AI integrations remain unavailable/disabled. ECB, Eurostat, and Stooq data are dated statistical references only; they are not live feeds, executable quotes, investment signals, or broker data. No API keys, credentials, dependencies, or paid services are required or introduced.
