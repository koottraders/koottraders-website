import Link from "next/link";
import { readOnlySources } from "../../lib/read-only-sources";

const modules = [
  { title: "Market data", detail: "Historical OHLC and provider-backed observations will appear here after source adapters and provenance checks are implemented." },
  { title: "Macro intelligence", detail: "ECB, Eurostat, FRED, and other public statistical sources remain read-only until data provenance is validated." },
  { title: "Technical research", detail: "Structure and indicator tools are preview concepts; no live signals are generated." },
  { title: "Portfolio & risk", detail: "Portfolio analytics require configured account data and validated risk contracts." },
  { title: "AI research assistant", detail: "AI features are disabled until an authorized provider and secure server-side integration are configured." },
  { title: "Broker connectivity", detail: "Broker connections and trade execution are disabled. This workspace cannot place orders." },
];

export default function WorkspacePage() {
  return <main className="workspace-preview">
    <span className="section-kicker">KOOTTRADERS WORKSPACE</span>
    <h1>Research workspace<br/><em>preview only.</em></h1>
    <p>This page demonstrates the intended product structure. It is not a connected trading terminal. No live prices, authenticated accounts, AI responses, broker connections, CRM services, or trade execution are available here.</p>
    <p><span className="status-disabled">PROVIDERS CONFIGURED · READ-ONLY SOURCES · NO LIVE FEED</span></p>

    <section className="provider-section" aria-labelledby="provider-sources">
      <div className="provider-heading">
        <div>
          <small>Source registry</small>
          <h2 id="provider-sources">Free, read-only research sources</h2>
        </div>
        <span className="status-disabled">Not connected to the preview</span>
      </div>
      <div className="provider-grid">
        {readOnlySources.map((source) => <article className="provider-tile" key={source.name}>
          <small>Priority {source.priority}</small>
          <h3>{source.name}</h3>
          <p>{source.purpose}</p>
          <span>{source.status}</span>
          <small>{source.access}</small>
        </article>)}
      </div>
    </section>

    <div className="workspace-grid">{modules.map((module) => <article className="workspace-tile" key={module.title}><small>Module preview</small><h2>{module.title}</h2><p>{module.detail}</p><span className="status-disabled">Disabled</span></article>)}</div>
    <p><Link href="/">← Back to KOOTTRADERS</Link></p>
  </main>;
}
