import type { ReactNode } from "react";
import SiteHeader from "./site-header";

export default function SiteShell({ children }: { children: ReactNode }) {
  return <div className="application-shell"><SiteHeader />{children}</div>;
}
