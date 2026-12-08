import test from "node:test";
import assert from "node:assert/strict";
import {buildSnapshot,parseCsv} from "../scripts/fetch-ecb-snapshot.mjs";
const csv=["KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
"D.USD.EUR.SP00.A,D,USD,EUR,SP00,A,2026-12-07,1.1642",
"D.GBP.EUR.SP00.A,D,GBP,EUR,SP00,A,2026-12-07,0.8721",
'D.CHF.EUR.SP00.A,D,CHF,EUR,SP00,A,2026-12-07,"0.9345"'].join("\n");
test("parses quoted CSV values",()=>{const rows=parseCsv(csv);assert.equal(rows.length,3);assert.equal(rows[2].OBS_VALUE,"0.9345");});
test("creates dated partial snapshot with provenance and no invented rates",()=>{const s=buildSnapshot(csv,"2026-12-08T00:00:00.000Z");assert.equal(s.status,"partial");assert.equal(s.observationDate,"2026-12-07");assert.equal(s.observations.length,3);assert.deepEqual(s.missingCurrencies,["JPY","CAD","AUD"]);assert.equal(s.units,"Units of the quoted currency per 1 EUR");});
test("empty response is unavailable",()=>{const s=buildSnapshot("KEY,TIME_PERIOD,OBS_VALUE\n");assert.equal(s.status,"unavailable");assert.deepEqual(s.observations,[]);});
