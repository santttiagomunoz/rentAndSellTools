import { Link, NavLink } from "react-router-dom";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-amber-500/10 text-amber-300"
      : "text-slate-300 hover:bg-slate-800 hover:text-slate-100"
  }`;

export function Header() {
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
          <button
            type="button"
            aria-disabled="true"
            title="Cart available in a later module"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-slate-800 px-3 py-2 text-sm font-medium text-slate-400"
          >
            Cart
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-800 px-1.5 text-xs font-semibold text-slate-300">
              0
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
