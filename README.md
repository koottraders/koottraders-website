# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS website built with Next.js 15, TypeScript, and the App Router. The original responsive design stylesheet is retained in `styles.css` and imported by `app/globals.css`.

## Local development

- Node.js 22+
- `npm install`
- `npm run dev`
- `npm run typecheck`
- `npm run build`

The production build uses Next.js static export and writes to `out/`.

## GitHub Pages

The Pages workflow builds and verifies `main` and feature branches. Only `main` uploads a Pages artifact and deploys it.

## Read-only research sources

The workspace preview documents a priority order for free public sources:

1. ECB SDMX — official euro-area reference FX and economic series.
2. Eurostat — European macroeconomic and statistical data.
3. Stooq — historical/delayed reference market observations.
4. FRED — U.S. economic and policy series.

The source registry is currently informational only. It does not fetch, cache, normalize, or present live observations. Data provenance, licensing review, rate limits, and provider availability must be validated before any source is enabled in the UI.

FRED may require a free API key. Because GitHub Pages is static, browser-visible keys must be considered public and no secret API key should be placed in this repository or a `NEXT_PUBLIC_*` variable.

## Production boundaries

`/workspace` is a clearly labeled preview. Market data, authentication, execution, broker connectivity, CRM, and AI integrations remain unavailable/disabled until real providers, server-side credentials, entitlement checks, and product policies are configured.

No API keys or secrets belong in source control. `.env.example` contains only an empty non-secret placeholder.
