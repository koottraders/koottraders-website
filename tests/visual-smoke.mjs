import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const root = join(process.cwd(), "out");
const prefix = "/koottraders-website";
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === prefix) pathname = "/";
    else if (pathname.startsWith(prefix + "/")) pathname = pathname.slice(prefix.length);
    const safe = normalize(pathname).replace(/^([.][.][/\\\\])+/, "");
    let file = join(root, safe);
    if (pathname.endsWith("/")) file = join(file, "index.html");
    let body;
    try { body = await readFile(file); }
    catch { body = await readFile(join(root, "404.html")); res.statusCode = 404; }
    res.setHeader("content-type", mime[extname(file)] ?? "application/octet-stream");
    res.end(body);
  } catch { res.statusCode = 500; res.end("Server error"); }
});
await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));
const browser = await chromium.launch({ headless: true });
const failures = [];
const record = (label, condition, detail = "") => {
  if (!condition) failures.push(`${label}: ${detail || "assertion failed"}`);
  console.log(`${condition ? "PASS" : "FAIL"} ${label}${detail ? " — " + detail : ""}`);
};
try {
  const cases = [
    { name: "desktop", width: 1440, height: 1000, mobile: false },
    { name: "tablet", width: 900, height: 900, mobile: false },
    { name: "mobile", width: 390, height: 844, mobile: true },
  ];
  for (const viewport of cases) {
    for (const route of ["/", "/dashboard/"]) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      page.setDefaultTimeout(6000);
      page.setDefaultNavigationTimeout(15000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(`http://127.0.0.1:4173${prefix}${route}`, { waitUntil: "domcontentloaded", timeout: 15000 });
      const label = `${viewport.name} ${route === "/" ? "homepage" : "dashboard"}`;
      const headers = await page.locator("header.site-header").count();
      record(`${label}: exactly one shared header`, headers === 1, `count=${headers}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      record(`${label}: no horizontal overflow`, overflow <= 1, `overflow=${overflow}px`);
      record(`${label}: no uncaught browser errors`, errors.length === 0, errors.join(" | "));
      if (route === "/dashboard/") {
        const sidebar = page.locator(".dash-sidebar");
        if (viewport.mobile) {
          const display = await sidebar.evaluate(el => getComputedStyle(el).display);
          record(`${label}: desktop sidebar hidden`, display === "none", `display=${display}`);
        } else {
          const visible = await sidebar.isVisible();
          record(`${label}: grouped desktop sidebar visible`, visible);
        }
      }
      if (viewport.width <= 1100) {
        await page.getByRole("button", { name: "Open menu" }).click();
        const menu = page.locator("#site-mobile-nav");
        record(`${label}: shared mobile menu opens`, await menu.evaluate(el => el.classList.contains("menu-open")));
        const moduleLink = menu.getByRole("link", { name: "Intelligence", exact: true }).first();
        record(`${label}: module navigation available in mobile menu`, await moduleLink.isVisible());
      } else if (route === "/") {
        await page.getByRole("button", { name: /Modules/ }).click();
        record(`${label}: homepage Modules menu opens`, await page.locator(".module-menu-panel").evaluate(el => el.classList.contains("menu-open")));
      }
      await page.screenshot({ path: `visual-artifacts/${viewport.name}-${route === "/" ? "home" : "dashboard"}.png`, fullPage: false });
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (failures.length) {
  console.error("Visual smoke failures:\n" + failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Responsive browser smoke checks passed.");
}
