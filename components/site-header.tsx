"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { label: "Platform", href: "/#platform", anchor: "#platform" },
  { label: "Intelligence", href: "/#intelligence", anchor: "#intelligence" },
  { label: "Research", href: "/#research", anchor: "#research" },
  { label: "Access", href: "/#pricing", anchor: "#pricing" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDashboard = pathname.startsWith("/dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [light, setLight] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("koottraders-theme") === "light";
    document.body.classList.toggle("light", saved);
    setLight(saved);
  }, []);

  function toggleTheme() {
    const next = !document.body.classList.contains("light");
    document.body.classList.toggle("light", next);
    window.localStorage.setItem("koottraders-theme", next ? "light" : "dark");
    setLight(next);
  }

  const navHref = (link: typeof links[number]) => isHome ? link.anchor : link.href;

  return (
    <header className="topbar site-header">
      <Link className="brand" href="/" aria-label="KOOTTRADERS home">
        <span className="brand-mark">KT</span>
        <span className="brand-name">KOOT<span>TRADERS</span></span>
      </Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {links.map((link) => <Link href={navHref(link)} key={link.label}>{link.label}</Link>)}
        <Link className={isDashboard ? "active" : ""} href="/dashboard">Pro Dashboard</Link>
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-toggle" type="button" onClick={toggleTheme} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} aria-pressed={light}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z"/></svg>
        </button>
        <Link className="button button-gold header-dashboard-cta" href="/dashboard">Open Pro Dashboard <span>→</span></Link>
        <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="site-mobile-nav" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen((open) => !open)}>
          <span/><span/><span/>
        </button>
      </div>
      <nav id="site-mobile-nav" className={`mobile-nav ${menuOpen ? "menu-open" : ""}`} aria-label="Mobile navigation">
        {links.map((link) => <Link href={navHref(link)} key={link.label} onClick={() => setMenuOpen(false)}>{link.label}</Link>)}
        <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Pro Dashboard</Link>
      </nav>
    </header>
  );
}
