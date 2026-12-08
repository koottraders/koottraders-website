import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export const SYMBOL = "^spx";
export const INTERVAL = "d";
export const LOOKBACK_DAYS = 180;
export const OUTPUT_PATH = resolve("public/data/stooq-historical-ohlc.json");
export const SOURCE_URL = "https://stooq.com/q/d/l/?s=%5Espx&i=d";

function csvRows(input) {
  const text = String(input ?? "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(field); field = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      if (row.some(value => value.trim() !== "")) rows.push(row);
      row = []; field = "";
    } else field += ch;
  }
  if (quoted) throw new Error("Stooq CSV contains an unterminated quoted field");
  if (field.length || row.length) { row.push(field); if (row.some(value => value.trim() !== "")) rows.push(row); }
  return rows;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseNumber(value) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function parseStooqCsv(csv, generatedAt = new Date().toISOString(), sourceUrl = SOURCE_URL) {
  const rows = csvRows(csv);
  if (rows.length < 2) throw new Error("Stooq CSV has no observation rows");
  const headers = rows[0].map(value => value.trim().replace(/^\uFEFF/, "").toLowerCase());
  const required = ["date", "open", "high", "low", "close"];
  for (const header of required) if (!headers.includes(header)) throw new Error("Stooq CSV is missing required " + header + " column");
  const indexes = Object.fromEntries(headers.map((header, index) => [header, index]));
  const datedRows = [];
  for (const cells of rows.slice(1)) {
    const date = String(cells[indexes.date] ?? "").trim();
    if (!validDate(date)) continue;
    datedRows.push({
      date,
      open: parseNumber(cells[indexes.open]),
      high: parseNumber(cells[indexes.high]),
      low: parseNumber(cells[indexes.low]),
      close: parseNumber(cells[indexes.close]),
      volume: indexes.volume === undefined ? null : parseNumber(cells[indexes.volume])
    });
  }
  if (!datedRows.length) throw new Error("Stooq CSV contains no valid dated rows");
  datedRows.sort((a, b) => b.date.localeCompare(a.date));
  const latest = datedRows[0];
  if ([latest.open, latest.high, latest.low, latest.close].some(value => value === null || value <= 0)) {
    throw new Error("Latest dated Stooq row has missing or invalid OHLC values (" + latest.date + ")");
  }
  if (latest.high < Math.max(latest.open, latest.close, latest.low) || latest.low > Math.min(latest.open, latest.close, latest.high)) {
    throw new Error("Latest dated Stooq row has inconsistent high/low values (" + latest.date + ")");
  }
  const observations = datedRows.filter(item =>
    [item.open, item.high, item.low, item.close].every(value => value !== null && value > 0) &&
    item.high >= Math.max(item.open, item.close, item.low) &&
    item.low <= Math.min(item.open, item.close, item.high)
  ).slice(0, 10);
  const partial = latest.volume === null;
  return {
    status: partial ? "partial" : "available",
    source: "Stooq public historical CSV",
    sourceUrl,
    symbol: SYMBOL,
    interval: "Daily (1 day)",
    dataset: "Historical daily OHLC",
    latestObservationDate: latest.date,
    buildGeneratedAt: generatedAt,
    latest: { ...latest },
    observations,
    availabilityMessage: partial ? "Stooq did not provide a valid volume value for the latest observation; OHLC values are available." : null
  };
}

export async function writeUnavailableSnapshot(message = "Stooq source unavailable", generatedAt = new Date().toISOString(), outputPath = OUTPUT_PATH, sourceUrl = SOURCE_URL) {
  const snapshot = {
    status: "unavailable",
    source: "Stooq public historical CSV",
    sourceUrl,
    symbol: SYMBOL,
    interval: "Daily (1 day)",
    dataset: "Historical daily OHLC",
    latestObservationDate: null,
    buildGeneratedAt: generatedAt,
    latest: null,
    observations: [],
    availabilityMessage: message
  };
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(snapshot, null, 2) + "\n");
  return snapshot;
}

export function buildSourceUrl(now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - LOOKBACK_DAYS);
  const ymd = date => date.toISOString().slice(0, 10).replaceAll("-", "");
  return "https://stooq.com/q/d/l/?s=%5Espx&i=d&d1=" + ymd(start) + "&d2=" + ymd(end);
}

export async function generateSnapshot({ fetchImpl = fetch, outputPath = OUTPUT_PATH, now = new Date() } = {}) {
  const generatedAt = now.toISOString();
  const sourceUrl = buildSourceUrl(now);
  await writeUnavailableSnapshot("Stooq request has not completed", generatedAt, outputPath, sourceUrl);
  try {
    const response = await fetchImpl(sourceUrl, {
      headers: { Accept: "text/csv" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error("Stooq returned HTTP " + response.status);
    const csv = await response.text();
    const snapshot = parseStooqCsv(csv, generatedAt, sourceUrl);
    await writeFile(outputPath, JSON.stringify(snapshot, null, 2) + "\n");
    console.log("Stooq historical OHLC snapshot: " + snapshot.status + " (" + snapshot.latestObservationDate + ")");
    return snapshot;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Stooq request error";
    console.warn("Stooq historical OHLC snapshot unavailable: " + message);
    return writeUnavailableSnapshot(message, generatedAt, outputPath, sourceUrl);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1])) await generateSnapshot();
