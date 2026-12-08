export const WORKER_MACRO_ENDPOINT = "https://koottraders.koottraders.workers.dev/api/macro";

const SERIES = [
  { id: "DFF", label: "Federal funds rate", unit: "%", source: "federal_funds_rate", maxAgeDays: 10 },
  { id: "CPIAUCSL", label: "CPI inflation (year over year)", unit: "% change", source: "cpi_yoy", maxAgeDays: 120 },
  { id: "UNRATE", label: "Unemployment rate", unit: "%", source: "unemployment", maxAgeDays: 60 },
  { id: "DGS10", label: "10-year Treasury yield", unit: "%", source: "treasury_10y", maxAgeDays: 10 },
  { id: "DGS2", label: "2-year Treasury yield", unit: "%", group: "yield_curve", maxAgeDays: 10 },
  { id: "DFII10", label: "10-year real Treasury yield", unit: "%", group: "real_yields", maxAgeDays: 10 },
  { id: "T5YIE", label: "5-year breakeven inflation", unit: "%", group: "breakeven_inflation", maxAgeDays: 10 },
  { id: "T10YIE", label: "10-year breakeven inflation", unit: "%", group: "breakeven_inflation", maxAgeDays: 10 }
];

const empty = (message) => ({
  status: "unavailable",
  retrievedAt: null,
  observations: [],
  message
});

function validDate(value) {
  if (typeof value !== "string" || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function readMetric(payload, spec) {
  if (spec.source) {
    const candidate = payload.metrics?.[spec.source]?.value ?? payload[spec.source];
    if (candidate && typeof candidate === "object") return candidate;
    return null;
  }
  const group = payload[spec.group];
  if (!Array.isArray(group)) return null;
  const entry = group.find((item) => item?.series_id === spec.id);
  return entry?.observation ?? null;
}

export function parseMacroPayload(payload, options = {}) {
  const now = options.now ?? Date.now();
  const maxResponseAgeMs = options.maxResponseAgeMs ?? 15 * 60 * 1000;
  if (!payload || typeof payload !== "object" || Array.isArray(payload) || payload.source !== "FRED") {
    return empty("The Worker returned an invalid macro response.");
  }
  if (!["connected", "partial"].includes(payload.status)) {
    return empty(typeof payload.error === "string" ? payload.error : "FRED macro data is unavailable.");
  }
  const retrieved = Date.parse(payload.retrieved_at);
  if (!Number.isFinite(retrieved) || retrieved > now + 5 * 60 * 1000 || now - retrieved > maxResponseAgeMs) {
    return empty("The Worker response is missing a recent retrieval timestamp. Values are hidden until fresh data is available.");
  }

  const observations = [];
  for (const spec of SERIES) {
    const candidate = readMetric(payload, spec);
    if (!candidate || typeof candidate !== "object") continue;
    const value = Number(candidate.value);
    const date = candidate.date;
    if (!Number.isFinite(value) || !validDate(date)) continue;
    const ageDays = (now - Date.parse(date + "T00:00:00Z")) / 86400000;
    if (ageDays < -1 || ageDays > spec.maxAgeDays) continue;
    observations.push({
      id: spec.id,
      label: spec.label,
      value,
      unit: spec.unit,
      date
    });
  }

  if (!observations.length) return empty("No valid, sufficiently recent observations were returned.");
  return {
    status: observations.length === SERIES.length ? "connected" : "partial",
    retrievedAt: new Date(retrieved).toISOString(),
    observations,
    message: observations.length === SERIES.length ? null : "Some series are missing, malformed, or too old and have been omitted."
  };
}

export function unavailableMacroState(message = "The Worker macro endpoint is unavailable.") {
  return empty(message);
}

export async function parseMacroHttpResponse(response, options = {}) {
  if (!response || typeof response.ok !== "boolean") {
    return empty("The Worker response is invalid.");
  }
  if (!response.ok) return empty(`Worker returned HTTP ${response.status}.`);
  const contentType = response.headers?.get?.("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return empty("The Worker response was not JSON.");
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    return empty("The Worker returned malformed JSON.");
  }
  return parseMacroPayload(payload, options);
}
