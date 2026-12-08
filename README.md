# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS website built with Next.js 15, TypeScript, and the App Router. The original responsive design stylesheet is retained in styles.css and imported by app/globals.css.

## Local development

- Node.js 22+
- npm install
- npm run dev
- npm test
- npm run typecheck
- npm run build

The production build runs best-effort build-time snapshots for ECB reference FX, Eurostat annual-average HICP, and FRED historical OHLC. They write public/data/ecb-reference-fx.json, public/data/eurostat-hicp-ea20.json, and public/data/fred-sp500-daily.json. The browser never calls any of these provider APIs. Each script writes an explicit unavailable snapshot before requesting data and overwrites it on failure, so stale values cannot survive a failed fetch. Provider outages do not block the static site build.

## ECB reference FX snapshot

The snapshot requests the ECB EXR daily spot reference series for USD, GBP, CHF, JPY, CAD, and AUD, quoted as units of the foreign currency per 1 EUR. It records source, exact request URL, dataset, units, observation date(s), build generation time, and each observation.

The /workspace page labels these values Reference—not live, shows per-currency observation dates and source provenance, and displays an unavailable state instead of fabricated values when the build-time request fails. It is a static build snapshot and does not refresh in the browser.

Official source: https://data.ecb.europa.eu/help/api/data-examples

## Eurostat HICP annual-average snapshot

The build-time snapshot reads the public Eurostat JSON-stat API for dataset prc_hicp_aind, filtered to geo=EA20, coicop=CP00, and unit=INX_A_AVG (annual average index). The parser discovers dimension positions by dimension name and flattens coordinates using the response's declared dimension sizes, so it does not depend on a fixed dimension order. It selects the latest valid observation and records the source, exact URL, dataset, geography, COICOP aggregate, unit, observation date, observation status, and build timestamp.

The /workspace section is read-only and clearly identifies the value as a dated statistical reference—not live data, a current inflation estimate, or a trading signal. A provisional/flagged latest observation is marked partial. A failed request or a response without a valid observation writes an unavailable snapshot with no value. No browser-side Eurostat request is made.

Official source: https://ec.europa.eu/eurostat/web/main/data/database

## FRED S&P 500 daily close snapshot

The build-time adapter requests the FRED public graph CSV download for series SP500, bounded to a rolling 180-calendar-day window using `cosd` and `coed`. The output is a daily closing index observation only; FRED does not provide OHLC values for this series through this feed. The parser accepts FRED's `observation_date,SP500` columns, skips sparse/missing observations (such as `.`), validates dates and positive numeric closes, and selects the latest valid dated observation.

The snapshot is written to `public/data/fred-sp500-daily.json` and records the official request URL, source, series ID/name, frequency, units, observation date, closing value, and build timestamp. Before every request, the script overwrites the file with an explicit unavailable state; HTTP failures, malformed CSV, or no valid observations leave a null close and no stale value. The request runs only during the build. The browser never calls FRED.

The /workspace section is labelled S&P 500 daily close and explicitly does not describe the value as OHLC, live market data, an executable quote, or an investment signal.

Official series: https://fred.stlouisfed.org/series/SP500
Official CSV download: https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500

**Source limitation:** FRED's SP500 series page attributes the series to S&P Dow Jones Indices LLC and states that the data are copyrighted and users should review the copyright information before sharing. Confirm applicable redistribution permission before public production display.

## GitHub Pages

The Pages workflow builds and verifies main and feature branches, including pull requests targeting main. Only main uploads a Pages artifact and deploys it. The Next.js basePath behavior remains unchanged.

## Production boundaries

The workspace remains a preview. Authentication, broker connectivity, trading/execution, portfolio services, CRM, and AI integrations remain unavailable/disabled. ECB, Eurostat, and FRED data are dated statistical references only; they are not live feeds, executable quotes, investment signals, or broker data. No API keys, credentials, dependencies, or paid services are required or introduced.
