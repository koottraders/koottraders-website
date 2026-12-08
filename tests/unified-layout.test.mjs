import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("one root shell provides the persistent brand and header to every route", () => {
  const layout = read("../app/layout.tsx");
  const shell = read("../components/site-shell.tsx");
  const header = read("../components/site-header.tsx");
  const landing = read("../app/landing-markup.ts");
  assert.ok(layout.includes("<SiteShell>{children}</SiteShell>"));
  assert.ok(shell.includes("<SiteHeader />"));
  assert.ok(header.includes("desktop-nav"));
  assert.ok(header.includes("mobile-nav"));
  assert.ok(header.includes("RESEARCH PREVIEW"));
  assert.ok(header.includes("localStorage"));
  assert.ok(!landing.includes("<header class="));
});

test("dashboard routes share the centralized grouped module navigation", () => {
  const shell = read("../lib/pro-dashboard.tsx");
  const navigation = read("../lib/dashboard-navigation.ts");
  const css = read("../app/globals.css");
  for (const route of ["/dashboard/intelligence", "/dashboard/scanner", "/dashboard/charts", "/dashboard/journal", "/dashboard/reports", "/dashboard/macro", "/dashboard/calendar", "/dashboard/news", "/dashboard/risk", "/dashboard/positioning", "/dashboard/bots", "/dashboard/system", "/dashboard/users"]) {
    assert.ok(navigation.includes(route), `Missing dashboard route: ${route}`);
  }
  assert.ok(shell.includes("dash-sidebar"));
  assert.ok(shell.includes("navGroups"));
  assert.ok(css.includes("Left-side dashboard module navigation"));
  assert.ok(shell.includes("ILLUSTRATIVE · NOT LIVE"));
});

test("mobile uses the shared module menu instead of a second dashboard sidebar", () => {
  const header = read("../components/site-header.tsx");
  const css = read("../app/globals.css");
  const sharedCss = read("../styles.css");
  assert.ok(header.includes("mobile-module-links"));
  assert.ok(header.includes("navGroups.map"));
  assert.ok(css.includes(".dash-sidebar{display:none!important}"));
  assert.ok(sharedCss.includes("mobile-module-links"));
});

test("homepage does not hardcode a dashboard route in raw HTML", () => {
  const landing = read("../app/landing-markup.ts");
  const header = read("../components/site-header.tsx");
  assert.ok(!landing.includes("./dashboard/"));
  assert.ok(header.includes('<Link href={item.href}'));
  assert.ok(header.includes('href="/dashboard"'));
  assert.ok(!landing.includes("Pro Dashboard"));
});

test("GitHub Pages basePath is delegated to Next.js Link and static export remains enabled", () => {
  const config = read("../next.config.mjs");
  const header = read("../components/site-header.tsx");
  assert.ok(config.includes("basePath"));
  assert.ok(config.includes('output: "export"'));
  assert.ok(!header.includes("koottraders.github.io"));
  assert.ok(!header.includes("window.location"));
});
