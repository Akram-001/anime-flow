import { ReactNode } from "react";
import { Navigation } from "@/components/Navigation";

interface LayoutProps { children: ReactNode; }

export const Layout = ({ children }: LayoutProps) => (
  <div className="min-h-screen bg-background">
    <main className="pb-24">{children}</main>
    <Navigation />
  </div>
);
export default Layout;
