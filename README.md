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

The Pages workflow runs install, production dependency audit, typecheck, build, and export-file verification on both `main` and `feature/product-ecosystem-foundation`. Only `main` uploads a Pages artifact and deploys. The project Pages base path is `/koottraders-website`; repository owner and deployment domain are not changed by this branch.

## Production boundaries

`/workspace` is a clearly labeled preview. Market data, authentication, execution, broker connectivity, CRM, and AI integrations remain unavailable/disabled until real providers, credentials, entitlements, and secure server-side contracts are configured. The site does not claim live prices, live AI, live trading, or working broker integrations. Chart and scorecard visuals are illustrative only.

No API keys or secrets belong in source control. `.env.example` contains only an empty non-secret placeholder.
