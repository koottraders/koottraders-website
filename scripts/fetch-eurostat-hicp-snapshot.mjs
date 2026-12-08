import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export const SOURCE_URL = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_aind?geo=EA20&coicop=CP00&unit=INX_A_AVG&lang=en";
export const OUTPUT_PATH = resolve("public/data/eurostat-hicp-ea20.json");
export const SERIES = { geo: "EA20", coicop: "CP00", unit: "INX_A_AVG" };

function categoryEntries(category) {
  const index = category?.index;
  if (Array.isArray(index)) return index.map((code, position) => [code, position]);
  if (index && typeof index === "object") return Object.entries(index);
  return [];
}

function flattenedPosition(indices, sizes) {
  let position = 0;
  for (let i = 0; i < sizes.length; i++) {
    let stride = 1;
    for (let j = i + 1; j < sizes.length; j++) stride *= sizes[j];
    position += indices[i] * stride;
  }
  return position;
}

function readValue(values, position) {
  if (Array.isArray(values)) return values[position];
  if (values && typeof values === "object") return values[String(position)];
  return undefined;
}

export function parseEurostatJsonStat(payload, generatedAt = new Date().toISOString()) {
  const ids = payload?.id;
  const sizes = payload?.size;
  const dimensions = payload?.dimension;
  if (!Array.isArray(ids) || !Array.isArray(sizes) || ids.length !== sizes.length || !dimensions || !payload.value) {
    throw new Error("Eurostat response is not a supported JSON-stat dataset");
  }

  const categoryMaps = ids.map(id => new Map(categoryEntries(dimensions[id]?.category)));
  const requiredIndices = {};
  for (const [dimension, code] of Object.entries(SERIES)) {
    const dimensionIndex = ids.indexOf(dimension);
    if (dimensionIndex < 0) throw new Error("Eurostat response is missing dimension " + dimension);
    const categoryIndex = categoryMaps[dimensionIndex].get(code);
    if (categoryIndex === undefined) throw new Error("Eurostat response is missing " + dimension + "=" + code);
    requiredIndices[dimension] = { dimensionIndex, categoryIndex };
  }

  const timeDimensionIndex = ids.findIndex(id => id === "time" || id === "TIME_PERIOD");
  if (timeDimensionIndex < 0) throw new Error("Eurostat response is missing its time dimension");
  const timeId = ids[timeDimensionIndex];
  const timeEntries = categoryEntries(dimensions[timeId]?.category);
  const observations = [];

  for (const [timeCode, timeIndex] of timeEntries) {
    const indices = ids.map((id, i) => {
      if (i === timeDimensionIndex) return timeIndex;
      const required = requiredIndices[id];
      return required ? required.categoryIndex : 0;
    });
    const position = flattenedPosition(indices, sizes);
    const raw = readValue(payload.value, position);
    const value = typeof raw === "number" ? raw : Number(raw);
    if (raw === undefined || raw === null || raw === "" || !Number.isFinite(value)) continue;
    const status = payload.status ? readValue(payload.status, position) : undefined;
    observations.push({ date: timeCode, value, status: typeof status === "string" && status.length ? status : null });
  }

  observations.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const latest = observations[0] ?? null;
  const status = !latest ? "unavailable" : latest.status ? "partial" : "available";
  const timeLabels = dimensions[timeId]?.category?.label ?? {};
  return {
    status,
    source: "Eurostat — Dissemination API (JSON-stat)",
    sourceUrl: SOURCE_URL,
    dataset: "prc_hicp_aind — HICP annual average indices",
    geography: "EA20 — Euro area (20 countries)",
    coicop: "CP00 — All-items HICP",
    unit: "INX_A_AVG — Annual average index",
    observationDate: latest?.date ?? null,
    observationLabel: latest ? (timeLabels[latest.date] ?? latest.date) : null,
    value: latest?.value ?? null,
    observationStatus: latest?.status ?? null,
    buildGeneratedAt: generatedAt,
    availabilityMessage: latest?.status ? "The latest observation carries Eurostat status flag: " + latest.status : (!latest ? "No valid observation was returned for the requested EA20 series." : null)
  };
}

export async function writeUnavailableSnapshot(message = "Eurostat source unavailable", generatedAt = new Date().toISOString()) {
  const snapshot = {
    status: "unavailable",
    source: "Eurostat — Dissemination API (JSON-stat)",
    sourceUrl: SOURCE_URL,
    dataset: "prc_hicp_aind — HICP annual average indices",
    geography: "EA20 — Euro area (20 countries)",
    coicop: "CP00 — All-items HICP",
    unit: "INX_A_AVG — Annual average index",
    observationDate: null,
    observationLabel: null,
    value: null,
    observationStatus: null,
    buildGeneratedAt: generatedAt,
    availabilityMessage: message
  };
  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
  return snapshot;
}

export async function generateSnapshot() {
  const generatedAt = new Date().toISOString();
  await writeUnavailableSnapshot("Eurostat request has not completed", generatedAt);
  try {
    const response = await fetch(SOURCE_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error("Eurostat returned HTTP " + response.status);
    const payload = await response.json();
    const snapshot = parseEurostatJsonStat(payload, generatedAt);
    if (snapshot.status === "unavailable") throw new Error(snapshot.availabilityMessage);
    await mkdir(dirname(OUTPUT_PATH), { recursive: true });
    await writeFile(OUTPUT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
    console.log("Eurostat HICP EA20 snapshot: " + snapshot.status + " (" + snapshot.observationDate + ")");
    return snapshot;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Eurostat request error";
    console.warn("Eurostat HICP EA20 snapshot unavailable: " + message);
    return writeUnavailableSnapshot(message, generatedAt);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1])) await generateSnapshot();
