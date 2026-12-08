import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("all routes receive one shared responsive application header", () => {
  const layout = read("../app/layout.tsx");
  const header = read("../components/site-header.tsx");
  const landing = read("../app/landing-markup.ts");
  assert.match(layout, /<SiteHeader\s*\/>/);
  assert.match(header, /desktop-nav/);
  assert.match(header, /mobile-nav/);
  assert.match(header, /localStorage/);
  assert.doesNotMatch(landing, /<header class=\\?"topbar/);
});

test("dashboard keeps all research routes in the shared application shell", () => {
  const shell = read("../lib/pro-dashboard.tsx");
  const css = read("../app/globals.css");
  for (const route of ["/dashboard/intelligence", "/dashboard/scanner", "/dashboard/charts", "/dashboard/journal", "/dashboard/reports", "/dashboard/macro", "/dashboard/calendar", "/dashboard/news", "/dashboard/risk", "/dashboard/positioning", "/dashboard/bots", "/dashboard/system", "/dashboard/users"]) {
    assert.ok(shell.includes(route), `Missing dashboard route: ${route}`);
  }
  assert.match(shell, /dash-module-nav/);
  assert.match(css, /Shared application design system/);
  assert.match(css, /\.dash-shell\{display:block/);
  assert.match(shell, /ILLUSTRATIVE · NOT LIVE/);
});
