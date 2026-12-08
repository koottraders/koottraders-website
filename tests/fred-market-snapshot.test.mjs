import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseFredCsv, generateSnapshot, writeUnavailableSnapshot, buildSourceUrl } from "../scripts/fetch-fred-market-snapshot.mjs";

const csv = "\uFEFFobservation_date,SP500\n2026-12-04,6840.25\n2026-12-05,.\n2026-12-08,6852.75\n";

test("parses FRED CSV and selects the latest valid S&P 500 close", () => {
  const result = parseFredCsv(csv, "2026-12-08T00:00:00.000Z");
  assert.equal(result.status, "available");
  assert.equal(result.seriesId, "SP500");
  assert.equal(result.seriesName, "S&P 500");
  assert.equal(result.observationDate, "2026-12-08");
  assert.equal(result.close, 6852.75);
  assert.match(result.sourceUrl, /fredgraph\.csv\?id=SP500/);
});

test("handles reordered and sparse observations without filling missing dates", () => {
  const sparse = "SP500,observation_date\n.,2026-12-08\n6812.5,2026-12-05\n6820,2026-12-04";
  const result = parseFredCsv(sparse);
  assert.equal(result.observationDate, "2026-12-05");
  assert.equal(result.close, 6812.5);
});

test("missing observations are ignored and an all-missing series is rejected", () => {
  assert.throws(() => parseFredCsv("observation_date,SP500\n2026-12-05,.\n2026-12-08,"), /no valid SP500 observations/);
});

test("malformed CSV and missing required headers are rejected", () => {
  assert.throws(() => parseFredCsv('observation_date,SP500\n"2026-12-08,1'), /unterminated/);
  assert.throws(() => parseFredCsv("date,value\n2026-12-08,1"), /observation_date and SP500/);
});

test("HTTP failure replaces a previous value with explicit unavailable state", async () => {
  const dir = await mkdtemp(join(tmpdir(), "fred-fetch-"));
  const path = join(dir, "snapshot.json");
  try {
    await writeFile(path, JSON.stringify({ status: "available", close: 9999, observationDate: "2026-12-08" }));
    const result = await generateSnapshot({
      outputPath: path,
      now: new Date("2026-12-08T00:00:00.000Z"),
      fetchImpl: async () => ({ ok: false, status: 403 })
    });
    const saved = JSON.parse(await readFile(path, "utf8"));
    assert.equal(result.status, "unavailable");
    assert.equal(saved.close, null);
    assert.equal(saved.observationDate, null);
    assert.match(saved.availabilityMessage, /HTTP 403/);
    assert.match(saved.sourceUrl, /cosd=2026-06-11&coed=2026-12-08/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("explicit unavailable writer clears all stale market values", async () => {
  const dir = await mkdtemp(join(tmpdir(), "fred-unavailable-"));
  const path = join(dir, "snapshot.json");
  try {
    await writeFile(path, JSON.stringify({ status: "available", close: 1234 }));
    await writeUnavailableSnapshot("blocked", "2026-12-08T00:00:00.000Z", path);
    const saved = JSON.parse(await readFile(path, "utf8"));
    assert.equal(saved.status, "unavailable");
    assert.equal(saved.close, null);
    assert.equal(saved.observationDate, null);
    assert.equal(saved.availabilityMessage, "blocked");
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("request is date-bounded to 180 calendar days", () => {
  const url = new URL(buildSourceUrl(new Date("2026-12-08T00:00:00.000Z")));
  assert.equal(url.searchParams.get("id"), "SP500");
  assert.equal(url.searchParams.get("cosd"), "2026-06-11");
  assert.equal(url.searchParams.get("coed"), "2026-12-08");
});
