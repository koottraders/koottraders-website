import test from "node:test";
import assert from "node:assert/strict";
import { parseEurostatJsonStat } from "../scripts/fetch-eurostat-hicp-snapshot.mjs";

function fixture({ ids = ["geo", "unit", "time", "coicop"], sizes = [1, 1, 3, 1], timeIndex = 2, values = { "0": 118.2, "1": 121.4, "2": 125.1 }, status } = {}) {
  const dimension = {
    geo: { category: { index: { EA20: 0 }, label: { EA20: "Euro area (20 countries)" } } },
    unit: { category: { index: { INX_A_AVG: 0 }, label: { INX_A_AVG: "Annual average index" } } },
    time: { category: { index: { "2022": 0, "2023": 1, "2024": 2 }, label: { "2022": "2022", "2023": "2023", "2024": "2024" } } },
    coicop: { category: { index: { CP00: 0 }, label: { CP00: "All-items HICP" } } }
  };
  return { id: ids, size: sizes, dimension, value: values, ...(status ? { status } : {}) };
}

test("parses latest observation using dimension names and JSON-stat flattening", () => {
  const payload = fixture();
  const result = parseEurostatJsonStat(payload, "2026-12-08T00:00:00.000Z");
  assert.equal(result.status, "available");
  assert.equal(result.value, 125.1);
  assert.equal(result.observationDate, "2024");
  assert.equal(result.geography, "EA20 — Euro area (20 countries)");
  assert.equal(result.unit, "INX_A_AVG — Annual average index");
});

test("supports a different dimension order and sparse values", () => {
  const payload = fixture({
    ids: ["time", "coicop", "geo", "unit"],
    sizes: [3, 1, 1, 1],
    values: { "0": 101, "2": 108 }
  });
  const result = parseEurostatJsonStat(payload);
  assert.equal(result.value, 108);
  assert.equal(result.observationDate, "2024");
});

test("marks a flagged latest observation partial", () => {
  const result = parseEurostatJsonStat(fixture({ status: { "2": "p" } }));
  assert.equal(result.status, "partial");
  assert.equal(result.observationStatus, "p");
});

test("returns unavailable when there are no valid values", () => {
  const result = parseEurostatJsonStat(fixture({ values: {} }));
  assert.equal(result.status, "unavailable");
  assert.equal(result.value, null);
  assert.equal(result.observationDate, null);
});
