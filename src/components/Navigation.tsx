import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Home, Search, Heart, User, Settings, Menu, X, Crown, Film, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/search", icon: Search, label: "Discover" },
  { path: "/favorites", icon: Heart, label: "My List" },
  { path: "/profile", icon: User, label: "Profile" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  return (
    <>
      <header className="af-header ninety-header">
        <div className="af-header-inner">
          <Link to="/" className="ninety-wordmark" aria-label="97movie home">
            <span className="ninety-logo-symbol"><b>97</b><i/></span>
            <span className="ninety-logo-type">97<span>MOVIE</span></span>
          </Link>
          <nav className="af-desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end className={({isActive}) => `af-nav-link ${isActive ? "active" : ""}`}><Home size={17}/><span>Home</span></NavLink>
            <NavLink to="/search" className={({isActive}) => `af-nav-link ${isActive ? "active" : ""}`}><Film size={17}/><span>Explore</span></NavLink>
            <Link to="/search?type=movies" className="af-nav-link"><Film size={17}/><span>Movies</span></Link>
            <Link to="/search?type=anime" className="af-nav-link"><Tv size={17}/><span>Anime</span></Link>
            <NavLink to="/favorites" className={({isActive}) => `af-nav-link ${isActive ? "active" : ""}`}><Heart size={17}/><span>My List</span></NavLink>
          </nav>
          <div className="af-header-actions">
            <Link to="/vip" className="af-vip-link"><Crown size={16}/><span>VIP</span></Link>
            <Button variant="ghost" size="icon" className="af-mobile-menu md:hidden" aria-label="Toggle menu" onClick={() => setIsMobileMenuOpen(v => !v)}>{isMobileMenuOpen ? <X size={21}/> : <Menu size={21}/>}</Button>
            <Link to="/profile" className="af-avatar-link" aria-label="Profile"><User size={18}/></Link>
          </div>
        </div>
        {isMobileMenuOpen && <div className="af-mobile-drawer">
          {navItems.map(({path,icon:Icon,label})=><NavLink key={path} to={path} end={path === "/"} onClick={()=>setIsMobileMenuOpen(false)} className={({isActive})=>`af-mobile-link ${isActive ? "active" : ""}`}><Icon size={19}/><span>{label}</span></NavLink>)}
          <Link to="/vip" onClick={()=>setIsMobileMenuOpen(false)} className="af-mobile-link"><Crown size={19}/><span>VIP Membership</span></Link>
        </div>}
      </header>

      {/* Bottom navigation intentionally preserved from the existing app. */}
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
