import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export const SERIES_ID = "SP500";
export const LOOKBACK_DAYS = 180;
export const OUTPUT_PATH = resolve("public/data/fred-sp500-daily.json");
export const SOURCE_URL = "https://fred.stlouisfed.org/graph/fredgraph.csv?id=SP500";

function parseCsvRows(input) {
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
  if (quoted) throw new Error("FRED CSV contains an unterminated quoted field");
  if (field.length || row.length) {
    row.push(field);
    if (row.some(value => value.trim() !== "")) rows.push(row);
  }
  return rows;
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function buildSourceUrl(now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - LOOKBACK_DAYS);
  const ymd = date => date.toISOString().slice(0, 10);
  return SOURCE_URL + "&cosd=" + ymd(start) + "&coed=" + ymd(end);
}

export function parseFredCsv(csv, generatedAt = new Date().toISOString(), sourceUrl = SOURCE_URL) {
  const rows = parseCsvRows(csv);
  if (rows.length < 2) throw new Error("FRED CSV has no observation rows");
  const headers = rows[0].map(value => value.trim().replace(/^\uFEFF/, "").toLowerCase());
  const dateIndex = headers.indexOf("observation_date");
  const valueIndex = headers.indexOf(SERIES_ID.toLowerCase());
  if (dateIndex < 0 || valueIndex < 0) throw new Error("FRED CSV must contain observation_date and SP500 columns");
  const observations = [];
  for (const cells of rows.slice(1)) {
    const date = String(cells[dateIndex] ?? "").trim();
    if (!isDate(date)) continue;
    const raw = String(cells[valueIndex] ?? "").trim();
    if (!raw || raw === ".") continue;
    const close = Number(raw);
    if (!Number.isFinite(close) || close <= 0) continue;
    observations.push({ date, close });
  }
  if (!observations.length) throw new Error("FRED CSV contains no valid SP500 observations");
  observations.sort((a, b) => b.date.localeCompare(a.date));
  const latest = observations[0];
  return {
    status: "available",
    source: "FRED (Federal Reserve Bank of St. Louis), sourced from S&P Dow Jones Indices LLC",
    sourceUrl,
    seriesId: SERIES_ID,
    seriesName: "S&P 500",
    frequency: "Daily, close",
    units: "Index, Not Seasonally Adjusted",
    observationDate: latest.date,
    close: latest.close,
    buildGeneratedAt: generatedAt,
    availabilityMessage: null
  };
}

export async function writeUnavailableSnapshot(message = "FRED source unavailable", generatedAt = new Date().toISOString(), outputPath = OUTPUT_PATH, sourceUrl = SOURCE_URL) {
  const snapshot = {
    status: "unavailable",
    source: "FRED (Federal Reserve Bank of St. Louis), sourced from S&P Dow Jones Indices LLC",
    sourceUrl,
    seriesId: SERIES_ID,
    seriesName: "S&P 500",
    frequency: "Daily, close",
    units: "Index, Not Seasonally Adjusted",
    observationDate: null,
    close: null,
    buildGeneratedAt: generatedAt,
    availabilityMessage: message
  };
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(snapshot, null, 2) + "\n");
  return snapshot;
}

export async function generateSnapshot({ fetchImpl = fetch, outputPath = OUTPUT_PATH, now = new Date() } = {}) {
  const generatedAt = now.toISOString();
  const sourceUrl = buildSourceUrl(now);
  await writeUnavailableSnapshot("FRED request has not completed", generatedAt, outputPath, sourceUrl);
  try {
    const response = await fetchImpl(sourceUrl, {
      headers: { Accept: "text/csv" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error("FRED returned HTTP " + response.status);
    const csv = await response.text();
    const snapshot = parseFredCsv(csv, generatedAt, sourceUrl);
    await writeFile(outputPath, JSON.stringify(snapshot, null, 2) + "\n");
    console.log("FRED S&P 500 daily close snapshot: available (" + snapshot.observationDate + ")");
    return snapshot;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown FRED request error";
    console.warn("FRED S&P 500 daily close snapshot unavailable: " + message);
    return writeUnavailableSnapshot(message, generatedAt, outputPath, sourceUrl);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1])) await generateSnapshot();
