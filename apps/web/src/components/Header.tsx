import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../hooks/useCart";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-amber-500/10 text-amber-300"
      : "text-slate-300 hover:bg-slate-800 hover:text-slate-100"
  }`;

export function Header() {
  const { isAuthenticated, user, logout } = useAuth();
  const { data: cart } = useCart();
  const navigate = useNavigate();

  const itemCount = cart?.itemCount ?? 0;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-lg font-black text-slate-950">
            R
          </span>
          <span className="text-base font-semibold tracking-tight sm:text-lg">
            Rent &amp; Sell Tools
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
          <NavLink to="/" end className={navLinkClass}>
            Catalog
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/cart" className={navLinkClass}>
              <span className="inline-flex items-center gap-2">
                Cart
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                    itemCount > 0
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {itemCount}
                </span>
              </span>
            </NavLink>
          )}

          {isAuthenticated ? (
            <>
              <span className="hidden max-w-40 truncate px-2 text-sm text-slate-400 sm:inline">
                {user?.nombre ?? user?.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={navLinkClass}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
