export const navGroups = [
  { title: "WORKSPACE", items: [
    { label: "Overview", href: "/dashboard" },
    { label: "Intelligence", href: "/dashboard/intelligence" },
    { label: "Scanner", href: "/dashboard/scanner" },
    { label: "Charts", href: "/dashboard/charts" },
    { label: "Journal", href: "/dashboard/journal" },
    { label: "Reports", href: "/dashboard/reports" },
  ]},
  { title: "MACRO & REGIME", items: [
    { label: "Macro desk", href: "/dashboard/macro" },
    { label: "Economic calendar", href: "/dashboard/calendar" },
    { label: "News monitor", href: "/dashboard/news" },
  ]},
  { title: "POSITIONING & FLOW", items: [
    { label: "Risk monitor", href: "/dashboard/risk" },
    { label: "Positioning", href: "/dashboard/positioning" },
    { label: "Strategy bots", href: "/dashboard/bots" },
  ]},
  { title: "SYSTEM", items: [
    { label: "System status", href: "/dashboard/system" },
    { label: "User access", href: "/dashboard/users" },
  ]},
  { title: "DATA", items: [{ label: "Data workspace", href: "/workspace" }] },
] as const;
