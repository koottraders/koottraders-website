import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseStooqCsv, generateSnapshot, writeUnavailableSnapshot, buildSourceUrl } from "../scripts/fetch-stooq-historical-snapshot.mjs";

const csv = "\uFEFFDate,Open,High,Low,Close,Volume\n2026-12-05,6800,6820,6780,6810,1200000\n2026-12-08,6820,6850,6810,6840,1400000\n";

test("parses Stooq CSV with BOM and selects the latest dated OHLC row", () => {
  const result = parseStooqCsv(csv, "2026-12-08T00:00:00.000Z");
  assert.equal(result.status, "available");
  assert.equal(result.symbol, "^spx");
  assert.equal(result.latestObservationDate, "2026-12-08");
  assert.deepEqual(result.latest, { date: "2026-12-08", open: 6820, high: 6850, low: 6810, close: 6840, volume: 1400000 });
  assert.equal(result.observations.length, 2);
  assert.match(result.sourceUrl, /stooq\.com\/q\/d\/l\/\?s=%5Espx&i=d/);
});

test("handles reversed CSV rows and still selects the newest date", () => {
  const reversed = "Date,Open,High,Low,Close,Volume\n2026-12-08,6820,6850,6810,6840,1400000\n2026-12-05,6800,6820,6780,6810,1200000";
  assert.equal(parseStooqCsv(reversed).latestObservationDate, "2026-12-08");
});

test("malformed CSV and missing required headers are rejected", () => {
  assert.throws(() => parseStooqCsv('Date,Open,High,Low,Close\n"2026-12-08,1,2,1,2'), /unterminated/);
  assert.throws(() => parseStooqCsv("Date,Open,High\n2026-12-08,1,2"), /missing required low/);
});

test("a latest dated row with missing OHLC is rejected instead of falling back to an older row", () => {
  const invalidLatest = "Date,Open,High,Low,Close,Volume\n2026-12-05,10,12,9,11,100\n2026-12-08,10,,9,11,200";
  assert.throws(() => parseStooqCsv(invalidLatest), /Latest dated.*missing or invalid OHLC/);
});

test("missing volume is represented as partial, without inventing a value", () => {
  const noVolume = "Date,Open,High,Low,Close\n2026-12-08,10,12,9,11";
  const result = parseStooqCsv(noVolume);
  assert.equal(result.status, "partial");
  assert.equal(result.latest.volume, null);
  assert.match(result.availabilityMessage, /volume/);
});

test("unavailable snapshot has no stale values", async () => {
  const dir = await mkdtemp(join(tmpdir(), "stooq-snapshot-"));
  const path = join(dir, "snapshot.json");
  try {
    await writeFile(path, JSON.stringify({ status: "available", latest: { close: 12345 } }));
    const result = await writeUnavailableSnapshot("network blocked", "2026-12-08T00:00:00.000Z", path);
    const saved = JSON.parse(await readFile(path, "utf8"));
    assert.equal(result.status, "unavailable");
    assert.equal(saved.latest, null);
    assert.deepEqual(saved.observations, []);
    assert.equal(saved.latestObservationDate, null);
    assert.equal(saved.availabilityMessage, "network blocked");
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("failed fetch overwrites a previous valid snapshot with unavailable data", async () => {
  const dir = await mkdtemp(join(tmpdir(), "stooq-fetch-"));
  const path = join(dir, "snapshot.json");
  try {
    await writeFile(path, JSON.stringify({ status: "available", latest: { close: 12345 }, observations: [{ close: 12345 }] }));
    const result = await generateSnapshot({
      outputPath: path,
      now: new Date("2026-12-08T00:00:00.000Z"),
      fetchImpl: async () => { throw new Error("endpoint blocked"); }
    });
    const saved = JSON.parse(await readFile(path, "utf8"));
    assert.equal(result.status, "unavailable");
    assert.equal(saved.latest, null);
    assert.deepEqual(saved.observations, []);
    assert.equal(saved.availabilityMessage, "endpoint blocked");
    assert.match(saved.sourceUrl, /d1=20260611&d2=20261208/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test("source request is bounded to a 180-day date window", () => {
  const url = new URL(buildSourceUrl(new Date("2026-12-08T00:00:00.000Z")));
  assert.equal(url.searchParams.get("s"), "^spx");
  assert.equal(url.searchParams.get("i"), "d");
  assert.equal(url.searchParams.get("d1"), "20260611");
  assert.equal(url.searchParams.get("d2"), "20261208");
});
