"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";

export type DashboardPageProps = {
  title: string;
  eyebrow: string;
  description: string;
  status?: string;
  children?: ReactNode;
};

export const navGroups = [
  { title: "MAIN", items: [
    { label: "Overview", href: "/dashboard", icon: "⌂" },
    { label: "Intelligence", href: "/dashboard/intelligence", icon: "◫" },
    { label: "Scanner", href: "/dashboard/scanner", icon: "⌁" },
    { label: "Charts", href: "/dashboard/charts", icon: "⌾" },
    { label: "Journal", href: "/dashboard/journal", icon: "▤" },
    { label: "Reports", href: "/dashboard/reports", icon: "▣" },
  ]},
  { title: "MACRO & REGIME", items: [
    { label: "Macro desk", href: "/dashboard/macro", icon: "⌗" },
    { label: "Economic calendar", href: "/dashboard/calendar", icon: "▦" },
    { label: "News monitor", href: "/dashboard/news", icon: "◉" },
  ]},
  { title: "POSITIONING & FLOW", items: [
    { label: "Risk monitor", href: "/dashboard/risk", icon: "⚖" },
    { label: "Positioning", href: "/dashboard/positioning", icon: "⇄" },
    { label: "Strategy bots", href: "/dashboard/bots", icon: "◈" },
  ]},
  { title: "SYSTEM & ADMIN", items: [
    { label: "System status", href: "/dashboard/system", icon: "◎" },
    { label: "User access", href: "/dashboard/users", icon: "♙" },
  ]},
];

function PreviewChart({ purple = false }: { purple?: boolean }) {
  const points = purple
    ? "0,78 54,72 102,76 150,61 200,66 250,52 300,58 350,42 400,48 450,34 500,39 550,26 600,22"
    : "0,72 54,62 102,55 150,58 200,43 250,49 300,29 350,35 400,20 450,27 500,11 550,19 600,8";
  const color = purple ? "#9a8cff" : "#27d7c3";
  return <svg viewBox="0 0 600 105" role="img" aria-label="Illustrative synthetic chart, not market data" preserveAspectRatio="none">
    <defs><linearGradient id={purple ? "dash-area-purple" : "dash-area-cyan"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".25"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
    {[20,40,60,80].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} className="dash-gridline"/>)}
    <polygon points={`0,105 ${points} 600,105`} fill={`url(#${purple ? "dash-area-purple" : "dash-area-cyan"})`}/>
    <polyline points={points} fill="none" stroke={color} strokeWidth="3" vectorEffect="non-scaling-stroke"/>
  </svg>;
}

export function Metric({ label, value, change, tone = "neutral" }: { label: string; value: string; change: string; tone?: "positive" | "negative" | "neutral" }) {
  return <article className="dash-metric"><small>{label}</small><strong>{value}</strong><span className={`dash-change ${tone}`}>{change}</span></article>;
}

export function ChartPanel({ title, subtitle, purple = false }: { title: string; subtitle: string; purple?: boolean }) {
  return <section className="dash-panel dash-chart"><header><div><small>ILLUSTRATIVE VISUAL</small><h2>{title}</h2></div><span className="dash-preview-tag">{subtitle}</span></header><PreviewChart purple={purple}/><footer><span>PREVIEW</span><span>NO SOURCE DATA</span><span>NOT LIVE</span></footer></section>;
}

export function DataTable({ title, rows }: { title: string; rows: Array<[string,string,string,string]> }) {
  return <section className="dash-panel"><header><div><small>RESEARCH VIEW</small><h2>{title}</h2></div><span className="dash-preview-tag">PREVIEW</span></header><div className="dash-table"><div className="dash-tr dash-th"><span>Module</span><span>Value</span><span>Change</span><span>State</span></div>{rows.map(row => <div className="dash-tr" key={row[0]}><strong>{row[0]}</strong><span>{row[1]}</span><span className="neutral">{row[2]}</span><span>{row[3]}</span></div>)}</div></section>;
}

export default function DashboardShell({ title, eyebrow, description, status = "Preview mode", children }: DashboardPageProps) {
  const pathname = usePathname();
  useEffect(() => {
    document.body.classList.toggle("light", window.localStorage.getItem("koottraders-theme") === "light");
  }, []);

  return <main className="dash-shell">
    <aside className="dash-sidebar">
      <Link className="dash-brand" href="/dashboard" aria-label="KOOTTRADERS dashboard home"><span>KT</span><strong>KOOTTRADERS<small>INSTITUTIONAL RESEARCH</small></strong></Link>
      <Link className="dash-site-link" href="/">← Back to Website</Link>
      <div className="dash-workspace-label">RESEARCH WORKSPACE</div>
      <nav aria-label="Professional dashboard navigation">{navGroups.map(group => <section className="dash-nav-group" key={group.title}><h2>{group.title}</h2>{group.items.map(item => <Link href={item.href} key={item.href} aria-current={pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`)) ? "page" : undefined}><b aria-hidden="true">{item.icon}</b><span>{item.label}</span></Link>)}</section>)}</nav>
      <div className="dash-sidebar-foot"><i/>STATIC PREVIEW BUILD<small>NO LIVE MARKET CONNECTION</small></div>
    </aside>
    <section className="dash-content">
      <header className="dash-topbar"><div><small>KOOTTRADERS / RESEARCH</small><h1>{title}</h1></div><div className="dash-actions"><span className="dash-live">{status}</span><Link href="/workspace">Workspace</Link><Link className="dash-website-link" href="/">KOOTTRADERS Website</Link></div></header>
      <div className="dash-page-heading"><div><span className="dash-eyebrow">{eyebrow}</span><p className="dash-description">{description}</p></div><span className="dash-preview-tag">ILLUSTRATIVE · NOT LIVE</span></div>
      {children ?? <>
        <div className="dash-metrics">
          <Metric label="MARKET DATA" value="UNAVAILABLE" change="No live provider connected"/>
          <Metric label="MACRO CONTEXT" value="REFERENCE ONLY" change="Dated ECB / Eurostat snapshots"/>
          <Metric label="SYSTEM MODE" value="PREVIEW" change="Authentication and execution disabled"/>
          <Metric label="DATA RIGHTS" value="RESTRICTED" change="SP500 pre-approval required"/>
        </div>
        <div className="dash-grid">
          <ChartPanel title="Research context" subtitle="Synthetic visual · no market series"/>
          <DataTable title="Module availability" rows={[
            ["ECB reference FX","Dated snapshot","Not live","Read-only"],
            ["Eurostat HICP","Dated snapshot","Not live","Read-only"],
            ["FRED SP500","Excluded","No permission","Restricted"],
            ["Broker / execution","Unavailable","Disabled","Offline"],
          ]}/>
        </div>
      </>}
      <footer className="dash-footer"><span>KOOTTRADERS · INSTITUTIONAL RESEARCH PREVIEW</span><span>NO LIVE DATA · NO EXECUTION · NO PRIVATE ADMIN</span></footer>
    </section>
  </main>;
}
