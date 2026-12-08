import Link from "next/link";
import type { ReactNode } from "react";

export type DashboardPageProps = {
  title: string;
  eyebrow: string;
  description: string;
  status?: string;
};

export const navGroups = [
  { title: "MAIN", items: [
    { label: "Home", href: "/", icon: "⌂" },
    { label: "Intelligence", href: "/dashboard/intelligence", icon: "◫" },
    { label: "SBT Scanner", href: "/dashboard/scanner", icon: "⌁", badge: "PRO" },
    { label: "Charts", href: "/dashboard/charts", icon: "⌾", badge: "PRO" },
    { label: "Trade Journal", href: "/dashboard/journal", icon: "▤", badge: "PRO" },
    { label: "All Reports", href: "/dashboard/reports", icon: "▣", badge: "PRO" },
  ]},
  { title: "MACRO & REGIME", items: [
    { label: "Macro Dashboard", href: "/dashboard/macro", icon: "⌗", badge: "4" },
    { label: "Economic Calendar", href: "/dashboard/calendar", icon: "▦" },
    { label: "Market News", href: "/dashboard/news", icon: "◉" },
    { label: "Risk & Methodology", href: "/dashboard/risk", icon: "⚖" },
  ]},
  { title: "POSITIONING & FLOW", items: [
    { label: "COT / Positioning", href: "/dashboard/positioning", icon: "⇄" },
  ]},
  { title: "SYSTEM & ADMIN", items: [
    { label: "Bot Controls", href: "/dashboard/bots", icon: "◈" },
    { label: "System Readiness", href: "/dashboard/system", icon: "◎" },
    { label: "User Management", href: "/dashboard/users", icon: "♙" },
  ]},
];

const sparkA = "0,74 54,64 102,56 150,58 200,44 250,50 300,30 350,36 400,21 450,28 500,11 550,20 600,8";
const sparkB = "0,82 54,76 102,79 150,66 200,69 250,57 300,60 350,48 400,52 450,36 500,42 550,29 600,24";

function SparkChart({ purple = false }: { purple?: boolean }) {
  const points = purple ? sparkB : sparkA;
  return <svg viewBox="0 0 600 105" role="img" aria-label="Illustrative performance chart" preserveAspectRatio="none">
    <defs><linearGradient id={purple ? "area-purple" : "area-cyan"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={purple ? "#8e7cff" : "#20d6c7"} stopOpacity=".36"/><stop offset="1" stopColor="#20d6c7" stopOpacity="0"/></linearGradient></defs>
    {[20,40,60,80].map(y => <line key={y} x1="0" x2="600" y1={y} y2={y} className="dash-gridline"/>)}
    <polygon points={`0,105 ${points} 600,105`} fill={`url(#${purple ? "area-purple" : "area-cyan"})`}/>
    <polyline points={points} fill="none" stroke={purple ? "#9a8cff" : "#27d7c3"} strokeWidth="3" vectorEffect="non-scaling-stroke"/>
  </svg>;
}

export function Metric({ label, value, change, tone = "positive" }: { label: string; value: string; change: string; tone?: "positive" | "negative" | "neutral" }) {
  return <article className="dash-metric"><small>{label}</small><strong>{value}</strong><span className={`dash-change ${tone}`}>{change}</span></article>;
}

export function ChartPanel({ title, subtitle, purple = false }: { title: string; subtitle: string; purple?: boolean }) {
  return <section className="dash-panel dash-chart"><header><div><small>MARKET ANALYTICS</small><h2>{title}</h2></div><span>{subtitle}</span></header><SparkChart purple={purple}/><footer><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></footer></section>;
}

export function DataTable({ title, rows }: { title: string; rows: Array<[string,string,string,string]> }) {
  return <section className="dash-panel"><header><div><small>DATA VIEW</small><h2>{title}</h2></div><span>PREVIEW</span></header><div className="dash-table"><div className="dash-tr dash-th"><span>Instrument</span><span>Value</span><span>Change</span><span>Signal</span></div>{rows.map(row => <div className="dash-tr" key={row[0]}><strong>{row[0]}</strong><span>{row[1]}</span><span className={row[2].startsWith("-") ? "negative" : "positive"}>{row[2]}</span><span>{row[3]}</span></div>)}</div></section>;
}

export default function DashboardShell({ title, eyebrow, description, status = "Preview", children }: DashboardPageProps & { children?: ReactNode }) {
  return <main className="dash-shell">
    <aside className="dash-sidebar">
      <Link className="dash-brand" href="/"><span>K</span><strong>KOOTTRADERS</strong></Link>
      <nav aria-label="Professional dashboard navigation">{navGroups.map(group => <div className="dash-nav-group" key={group.title}><small>{group.title}</small>{group.items.map(item => <Link href={item.href} key={item.label}><b>{item.icon}</b><span>{item.label}</span>{item.badge && <em>{item.badge}</em>}</Link>)}</div>)}</nav>
    </aside>
    <section className="dash-content">
      <header className="dash-topbar"><div><small>{eyebrow}</small><h1>{title}</h1></div><div className="dash-actions"><span className="dash-live">● {status}</span><Link href="/workspace">Workspace</Link></div></header>
      <p className="dash-description">{description}</p>
      {children ?? <>
        <div className="dash-metrics"><Metric label="Active instruments" value="24" change="+4 this week"/><Metric label="Net return" value="+7.36%" change="Trailing 12 months"/><Metric label="Win rate" value="58%" change="Current sample" tone="neutral"/><Metric label="Risk score" value="Moderate" change="No live account" tone="neutral"/></div>
        <div className="dash-grid"><ChartPanel title="Cumulative seasonality" subtitle="Illustrative annual profile"/><DataTable title="Market watch" rows={[["EUR / USD","1.0842","+0.18%","Neutral"],["GBP / USD","1.2741","+0.32%","Bullish"],["XAU / USD","2,322.40","-0.42%","Neutral"],["US 10Y","4.26%","-2.1 bp","Neutral"]]}/></div>
      </>}
    </section>
  </main>;
}
