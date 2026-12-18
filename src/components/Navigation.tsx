import { useState } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import { Home, Search, Heart, User, Settings, Menu, X, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/search", icon: Search, label: "Discover" },
  { path: "/favorites", icon: Heart, label: "My List" },
  { path: "/profile", icon: User, label: "Profile" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <header className="af-header">
        <div className="af-header-inner">
          <Link to="/" className="af-brand" aria-label="AnimeFlow home">
            <span className="af-brand-mark"><img src={logo} alt="" /></span>
            <span>ANIME<span>FLOW</span></span>
          </Link>

          <nav className="af-desktop-nav" aria-label="Main navigation">
            {navItems.map(({ path, icon: Icon, label }) => (
              <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => `af-nav-link ${isActive ? "active" : ""}`}>
                <Icon size={17} strokeWidth={2} /><span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="af-header-actions">
            <Link to="/vip" className="af-vip-link"><Crown size={16} /> <span>VIP</span></Link>
            <Button variant="ghost" size="icon" className="af-mobile-menu md:hidden" aria-label="Toggle menu" onClick={() => setIsMobileMenuOpen(v => !v)}>
              {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </Button>
            <Link to="/profile" className="af-avatar-link" aria-label="Profile"><User size={18} /></Link>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div className="af-mobile-drawer">
            {navItems.map(({ path, icon: Icon, label }) => (
              <NavLink key={path} to={path} end={path === "/"} onClick={() => setIsMobileMenuOpen(false)} className={({ isActive }) => `af-mobile-link ${isActive ? "active" : ""}`}>
                <Icon size={19} /><span>{label}</span>
              </NavLink>
            ))}
            <Link to="/vip" onClick={() => setIsMobileMenuOpen(false)} className="af-mobile-link"><Crown size={19} /><span>VIP Membership</span></Link>
          </div>
        )}
      </header>

      <nav className="af-bottom-nav" aria-label="Mobile navigation">
        {navItems.slice(0, 2).map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => `af-bottom-link ${isActive ? "active" : ""}`}>
            <Icon size={21} strokeWidth={2} /><span>{label}</span>
          </NavLink>
        ))}
        <Link to="/vip" className="af-bottom-vip" aria-label="VIP"><Crown size={22} /></Link>
        {navItems.slice(2, 4).map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `af-bottom-link ${isActive ? "active" : ""}`}>
            <Icon size={21} strokeWidth={2} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};
