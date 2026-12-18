import { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";

interface LayoutProps { children: ReactNode; }

export const Layout = ({ children }: LayoutProps) => (
  <div className="af-app-shell">
    <main className="af-main-content">{children}</main>
    <Navigation />
  </div>
);
export default Layout;
