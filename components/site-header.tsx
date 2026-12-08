"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navGroups } from "../lib/dashboard-navigation";

const publicLinks = [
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
  const [modulesOpen, setModulesOpen] = useState(false);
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

  const publicHref = (link: typeof publicLinks[number]) => isHome ? link.anchor : link.href;
  const closeMenus = () => { setMenuOpen(false); setModulesOpen(false); };

  return (
    <header className="topbar site-header">
      <Link className="brand" href="/" aria-label="KOOTTRADERS home" onClick={closeMenus}>
        <span className="brand-mark">KT</span>
        <span className="brand-name">KOOT<span>TRADERS</span></span>
      </Link>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {publicLinks.map((link) => <Link href={publicHref(link)} key={link.label}>{link.label}</Link>)}
        {isHome && <div className="module-menu">
          <button type="button" className={modulesOpen ? "active" : ""} aria-expanded={modulesOpen} aria-controls="desktop-module-menu" onClick={() => setModulesOpen((open) => !open)}>Modules <span aria-hidden="true">⌄</span></button>
          <div id="desktop-module-menu" className={`module-menu-panel ${modulesOpen ? "menu-open" : ""}`}>
            {navGroups.map(group => <section key={group.title}><h2>{group.title}</h2>{group.items.map(item => <Link href={item.href} key={item.href} onClick={closeMenus}>{item.label}</Link>)}</section>)}
          </div>
        </div>}
        <Link className={isDashboard ? "active" : ""} href="/dashboard">Pro Dashboard</Link>
      </nav>
      <div className="header-actions">
        <span className="site-preview-status"><i/> RESEARCH PREVIEW</span>
        <button className="icon-button theme-toggle" type="button" onClick={toggleTheme} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} aria-pressed={light}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z"/></svg>
        </button>
        <Link className="button button-gold header-dashboard-cta" href="/dashboard">Open Pro Dashboard <span>→</span></Link>
        <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="site-mobile-nav" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => {setMenuOpen((open) => !open);setModulesOpen(false);}}>
          <span/><span/><span/>
        </button>
      </div>
      <nav id="site-mobile-nav" className={`mobile-nav ${menuOpen ? "menu-open" : ""}`} aria-label="Site and module navigation">
        <div className="mobile-public-links">
          {publicLinks.map((link) => <Link href={publicHref(link)} key={link.label} onClick={closeMenus}>{link.label}</Link>)}
          <Link href="/dashboard" onClick={closeMenus}>Pro Dashboard overview</Link>
        </div>
        <div className="mobile-module-links">
          <span className="mobile-nav-heading">RESEARCH MODULES</span>
          {navGroups.map(group => <section key={group.title}><h2>{group.title}</h2>{group.items.map(item => <Link href={item.href} key={item.href} onClick={closeMenus}>{item.label}</Link>)}</section>)}
        </div>
      </nav>
    </header>
  );
}
