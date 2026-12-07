export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; {new Date().getFullYear()} Rent &amp; Sell Tools. Catalog
          module.
        </p>
        <p>Tools to rent and buy, built for makers.</p>
      </div>
    </footer>
  );
}
