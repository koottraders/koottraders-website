"use client";

import { useCallback, useEffect, useState } from "react";
import { parseMacroHttpResponse, unavailableMacroState, WORKER_MACRO_ENDPOINT } from "../lib/fred-macro-contract.mjs";

type MacroState = ReturnType<typeof unavailableMacroState>;

const SERIES_URLS: Record<string, string> = {
  DFF: "https://fred.stlouisfed.org/series/DFF",
  CPIAUCSL: "https://fred.stlouisfed.org/series/CPIAUCSL",
  UNRATE: "https://fred.stlouisfed.org/series/UNRATE",
  DGS10: "https://fred.stlouisfed.org/series/DGS10",
  DGS2: "https://fred.stlouisfed.org/series/DGS2",
  DFII10: "https://fred.stlouisfed.org/series/DFII10",
  T5YIE: "https://fred.stlouisfed.org/series/T5YIE",
  T10YIE: "https://fred.stlouisfed.org/series/T10YIE"
};

function formatValue(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

export default function FredMacroPanel() {
  const [state, setState] = useState<MacroState>(() => unavailableMacroState("Connecting to the KOOTTRADERS Worker…"));
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setState(unavailableMacroState("Requesting a fresh response from the KOOTTRADERS Worker…"));
    try {
      const response = await fetch(WORKER_MACRO_ENDPOINT, {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal
      });
      const parsed = await parseMacroHttpResponse(response);
      setState(parsed);
    } catch (error) {
      if (signal?.aborted) return;
      setState(unavailableMacroState(error instanceof Error ? error.message : "The Worker macro request failed."));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  return (
    <section className="provider-section fred-live-panel" aria-labelledby="fred-worker-title">
      <div className="provider-heading">
        <div><small>FRED · KOOTTRADERS CLOUDFLARE WORKER</small><h2 id="fred-worker-title">U.S. macroeconomic indicators</h2></div>
        <span className={`ecb-state ecb-state-${state.status === "connected" ? "available" : state.status === "partial" ? "partial" : "unavailable"}`}>
          {loading ? "Connecting" : state.status === "connected" ? "Connected" : state.status === "partial" ? "Partial data" : "Unavailable"}
        </span>
      </div>
      <p>The browser requests only the KOOTTRADERS Worker. The FRED API key remains server-side. Values are dated observations, not live market quotes or trading signals.</p>
      {state.observations.length ? (
        <div className="provider-grid fred-macro-grid">
          {state.observations.map(item => (
            <article className="provider-tile fred-macro-tile" key={item.id}>
              <small>{item.id} · FRED</small>
              <h3>{item.label}</h3>
              <strong>{formatValue(item.value)} <span>{item.unit}</span></strong>
              <p>Observation date: {item.date}</p>
              <a href={SERIES_URLS[item.id]} target="_blank" rel="noreferrer">Official FRED series ↗</a>
            </article>
          ))}
        </div>
      ) : (
        <div className="ecb-unavailable" role="status"><strong>Macro observations unavailable.</strong><p>{state.message}</p></div>
      )}
      {state.message && state.observations.length > 0 ? <p className="ecb-warning">{state.message}</p> : null}
      <div className="fred-panel-footer">
        <span>{state.retrievedAt ? `Worker retrieved: ${new Date(state.retrievedAt).toLocaleString("en-US", { timeZone: "UTC", hour12: false })} UTC` : "No fresh Worker response"}</span>
        <button type="button" onClick={() => void refresh() } disabled={loading}>{loading ? "Refreshing…" : "Refresh macro data"}</button>
      </div>
      <div className="fred-series-links" aria-label="Official FRED series links">
        <strong>Official FRED series pages</strong>
        <div>
          <a href={SERIES_URLS.DFF} target="_blank" rel="noreferrer">DFF ↗</a>
          <a href={SERIES_URLS.CPIAUCSL} target="_blank" rel="noreferrer">CPIAUCSL ↗</a>
          <a href={SERIES_URLS.UNRATE} target="_blank" rel="noreferrer">UNRATE ↗</a>
          <a href={SERIES_URLS.DGS10} target="_blank" rel="noreferrer">DGS10 ↗</a>
          <a href={SERIES_URLS.DGS2} target="_blank" rel="noreferrer">DGS2 ↗</a>
          <a href={SERIES_URLS.DFII10} target="_blank" rel="noreferrer">DFII10 ↗</a>
          <a href={SERIES_URLS.T5YIE} target="_blank" rel="noreferrer">T5YIE ↗</a>
          <a href={SERIES_URLS.T10YIE} target="_blank" rel="noreferrer">T10YIE ↗</a>
        </div>
      </div>
      <p className="ecb-disclaimer">Source: Federal Reserve Bank of St. Louis, FRED. Attribution and terms: <a href="https://fred.stlouisfed.org/" target="_blank" rel="noreferrer">FRED</a>. Each tile links to its official series. SP500 is not requested or displayed. No FRED key is present in this website repository.</p>
    </section>
  );
}
