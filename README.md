# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS website built with Next.js 15, TypeScript, and the App Router. The original responsive design stylesheet is retained in styles.css and imported by app/globals.css.

## Local development

- Node.js 22+
- npm install
- npm run dev
- npm test
- npm run typecheck
- npm run build

The production build runs the ECB and Eurostat snapshot scripts before Next.js static export. They write public/data/ecb-reference-fx.json and public/data/eurostat-hicp-ea20.json. The browser never calls either provider API. If a request fails or has no valid observation, the corresponding script first writes and retains an explicit unavailable snapshot; failed requests cannot leave an older value in place. These best-effort data fetches do not block the site build.

## ECB reference FX snapshot

The snapshot requests the ECB EXR daily spot reference series for USD, GBP, CHF, JPY, CAD, and AUD, quoted as units of the foreign currency per 1 EUR. It records source, exact request URL, dataset, units, observation date(s), build generation time, and each observation.

The /workspace page labels these values Reference—not live, shows per-currency observation dates and source provenance, and displays an unavailable state instead of fabricated values when the build-time request fails. It is a static build snapshot and does not refresh in the browser.

Official source: https://data.ecb.europa.eu/help/api/data-examples

## Eurostat HICP annual-average snapshot

The build-time snapshot reads the public Eurostat JSON-stat API for dataset prc_hicp_aind, filtered to geo=EA20, coicop=CP00, and unit=INX_A_AVG (annual average index). The parser discovers dimension positions by dimension name and flattens coordinates using the response's declared dimension sizes, so it does not depend on a fixed dimension order. It selects the latest valid observation and records the source, exact URL, dataset, geography, COICOP aggregate, unit, observation date, observation status, and build timestamp.

The /workspace section is read-only and clearly identifies the value as a dated statistical reference—not live data, a current inflation estimate, or a trading signal. A provisional/flagged latest observation is marked partial. A failed request or a response without a valid observation writes an unavailable snapshot with no value. No browser-side Eurostat request is made.

Official source: https://ec.europa.eu/eurostat/web/main/data/database

## GitHub Pages

The Pages workflow builds and verifies main and feature branches, including pull requests targeting main. Only main uploads a Pages artifact and deploys it. The Next.js basePath behavior remains unchanged.

## Production boundaries

The workspace remains a preview. Authentication, broker connectivity, trading/execution, portfolio services, CRM, and AI integrations remain unavailable/disabled. ECB and Eurostat data are dated statistical references only; they are not live feeds, executable quotes, investment signals, or broker data. No API keys, credentials, dependencies, or paid services are required or introduced.
