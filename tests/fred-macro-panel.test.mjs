import test from "node:test";
import assert from "node:assert/strict";
import { parseMacroPayload, parseMacroHttpResponse, unavailableMacroState, WORKER_MACRO_ENDPOINT } from "../lib/fred-macro-contract.mjs";

const now = Date.parse("2026-12-08T16:30:00.000Z");
const observation = (value, date = "2026-12-07") => ({ value, date });
function payload() {
  return {
    source: "FRED",
    status: "connected",
    retrieved_at: "2026-12-08T16:29:32.221Z",
    metrics: {
      federal_funds_rate: { value: observation(3.89), status: "connected" },
      cpi_yoy: { value: observation(4.08, "2026-10-01"), status: "connected" },
      unemployment: { value: observation(4, "2026-11-01"), status: "connected" },
      treasury_10y: { value: observation(5.01), status: "connected" }
    },
    yield_curve: [{ series_id: "DGS2", observation: observation(4.79), status: "connected" }],
    real_yields: [{ series_id: "DFII10", observation: observation(2.9), status: "connected" }],
    breakeven_inflation: [
      { series_id: "T5YIE", observation: observation(2.11), status: "connected" },
      { series_id: "T10YIE", observation: observation(2.12), status: "connected" }
    ],
    // These are intentionally ignored by the website contract.
    sp500: observation(6000),
    extra_series: [{ series_id: "DGS5", observation: observation(4.8) }]
  };
}

test("Worker endpoint is the only browser macro API", () => {
  assert.equal(WORKER_MACRO_ENDPOINT, "https://koottraders.koottraders.workers.dev/api/macro");
});

test("parses exactly the eight approved FRED series", () => {
  const result = parseMacroPayload(payload(), { now });
  assert.equal(result.status, "connected");
  assert.deepEqual(result.observations.map(x => x.id), ["DFF", "CPIAUCSL", "UNRATE", "DGS10", "DGS2", "DFII10", "T5YIE", "T10YIE"]);
  assert.equal(result.observations.length, 8);
  assert.equal(result.observations.some(x => x.id === "SP500"), false);
  assert.equal(result.observations.some(x => x.id === "DGS5"), false);
});

test("partial payload omits missing and malformed observations", () => {
  const input = payload();
  input.metrics.unemployment.value.value = "not-a-number";
  input.yield_curve = [];
  const result = parseMacroPayload(input, { now });
  assert.equal(result.status, "partial");
  assert.equal(result.observations.some(x => x.id === "UNRATE"), false);
  assert.equal(result.observations.some(x => x.id === "DGS2"), false);
});

test("unavailable Worker payload produces no values", () => {
  const input = payload();
  input.status = "unavailable";
  input.error = "FRED is down";
  const result = parseMacroPayload(input, { now });
  assert.equal(result.status, "unavailable");
  assert.deepEqual(result.observations, []);
  assert.match(result.message, /FRED is down/);
});

test("malformed response and invalid JSON shape produce unavailable state", () => {
  assert.equal(parseMacroPayload(null, { now }).status, "unavailable");
  assert.equal(parseMacroPayload({ source: "other", status: "connected" }, { now }).observations.length, 0);
});

test("stale response clears all values rather than retaining previous observations", () => {
  const old = payload();
  old.retrieved_at = "2026-12-08T15:00:00.000Z";
  const result = parseMacroPayload(old, { now, maxResponseAgeMs: 15 * 60 * 1000 });
  assert.equal(result.status, "unavailable");
  assert.deepEqual(result.observations, []);
});

test("stale individual series are omitted", () => {
  const input = payload();
  input.metrics.federal_funds_rate.value = observation(3.9, "2026-11-01");
  const result = parseMacroPayload(input, { now });
  assert.equal(result.status, "partial");
  assert.equal(result.observations.some(x => x.id === "DFF"), false);
});

test("explicit unavailable state always has an empty observation list", () => {
  const result = unavailableMacroState("network error");
  assert.equal(result.status, "unavailable");
  assert.deepEqual(result.observations, []);
  assert.equal(result.message, "network error");
});

test("HTTP error response is unavailable and exposes no prior values", async () => {
  const response = new Response(JSON.stringify(payload()), { status: 502, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  const result = await parseMacroHttpResponse(response, { now });
  assert.equal(result.status, "unavailable");
  assert.deepEqual(result.observations, []);
  assert.match(result.message, /HTTP 502/);
});

test("non-JSON and malformed JSON responses are unavailable", async () => {
  const html = new Response("<html>error</html>", { status: 200, headers: { "content-type": "text/html" } });
  const badJson = new Response("{bad", { status: 200, headers: { "content-type": "application/json" } });
  assert.equal((await parseMacroHttpResponse(html, { now })).observations.length, 0);
  assert.equal((await parseMacroHttpResponse(badJson, { now })).status, "unavailable");
});

test("fresh HTTP JSON response parses and respects no-store header from Worker", async () => {
  const response = new Response(JSON.stringify(payload()), { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  assert.match(response.headers.get("cache-control"), /no-store/);
  const result = await parseMacroHttpResponse(response, { now });
  assert.equal(result.status, "connected");
  assert.equal(result.observations.length, 8);
});
