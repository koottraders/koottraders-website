import Link from "next/link";

const modules = [
  { title: "Market data", detail: "Historical OHLC and provider-backed observations will appear here after a licensed data provider is configured." },
  { title: "Macro intelligence", detail: "Economic releases, policy data, and cross-asset context are not connected in this preview." },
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
    <p><span className="status-disabled">PREVIEW · PROVIDERS NOT CONFIGURED</span></p>
    <div className="workspace-grid">{modules.map((module) => <article className="workspace-tile" key={module.title}><small>Module preview</small><h2>{module.title}</h2><p>{module.detail}</p><span className="status-disabled">Disabled</span></article>)}</div>
    <p><Link href="/">← Back to KOOTTRADERS</Link></p>
  </main>;
}
