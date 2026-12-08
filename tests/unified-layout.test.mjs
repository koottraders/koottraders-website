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
  assert.match(shell, /dash-sidebar/);
  assert.match(shell, /dash-nav-group/);
  assert.ok(css.includes(".dash-layout{display:grid;grid-template-columns:224px"));
  assert.match(css, /Left-side dashboard module navigation/);
  assert.match(css, /Shared application design system/);
  assert.match(css, /\.dash-shell\{display:block/);
  assert.match(shell, /ILLUSTRATIVE · NOT LIVE/);
});
