import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getBiggestDrops } from "../data/products";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/price-history", label: "Price History" },
  { to: "/compare", label: "Compare" },
  { to: "/stores", label: "Stores" },
  { to: "/amazon-import", label: "Order Analytics" },
  { to: "/deals", label: "Deals" }
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dealsCount = getBiggestDrops(6).length;
  const counts = {
    "/deals": dealsCount
  };

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container nav-container">
        <Link className="site-logo" to="/" onClick={closeMenu}>
          Price<span>History</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "\u2715" : "\u2630"}
        </button>

        <nav className={menuOpen ? "main-nav open" : "main-nav"}>
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={closeMenu}
            >
              {link.label}
              {link.to in counts ? ` (${counts[link.to]})` : ""}
            </NavLink>
          ))}
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button
                type="button"
                className="nav-logout"
                onClick={() => {
                  closeMenu();
                  logout();
                  navigate("/login", { replace: true });
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link className="nav-login-link" to="/login" onClick={closeMenu}>Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;
