# KOOTTRADERS Website

Responsive institutional-style KOOTTRADERS product website built with Next.js 14, TypeScript, and the App Router.

## Local development

- Node.js 20+
- `npm install`
- `npm run dev`
- `npm run typecheck`
- `npm run build`

The production build uses static export and writes to `out/`.

## GitHub Pages

`.github/workflows/pages.yml` installs dependencies, typechecks, builds, verifies both exported routes, and deploys `out/` from `main`. Feature branches run build verification without publishing a deployment. GitHub Actions uses the `/koottraders-website` project Pages base path.

## Production boundaries

`/workspace` is a clearly labeled preview. Market data, authentication, execution, broker connectivity, CRM, and AI integrations remain disabled until real providers, credentials, entitlements, and server-side contracts are configured. The site does not claim live prices, live AI, live trading, or working broker integrations. Chart and scorecard visuals are illustrative only.

No API keys or secrets belong in source control. `.env.example` contains only an empty non-secret placeholder.
