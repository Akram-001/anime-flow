import { NavLink, useLocation } from "react-router-dom";
import { Home, Heart, User, Settings } from "lucide-react";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/favorites", icon: Heart, label: "My List" },
  { path: "/profile", icon: User, label: "Profile" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export const Navigation = () => {
  const location = useLocation();
  if (["/login", "/signup"].includes(location.pathname)) return null;
  return (
    <nav className="af-bottom-nav" aria-label="Main navigation">
      {navItems.map(({ path, icon: Icon, label }) => (
        <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => `af-bottom-link ${isActive ? "active" : ""}`}>
          <Icon size={21} strokeWidth={2} /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
