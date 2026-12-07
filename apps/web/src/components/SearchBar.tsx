import { useEffect, useState } from "react";
import type { Category } from "../lib/types";

interface SearchBarProps {
  q: string;
  categoryId: string;
  categories: Category[];
  onSubmit: (values: { q: string; categoryId: string }) => void;
}

const controlClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400";

export function SearchBar({
  q,
  categoryId,
  categories,
  onSubmit,
}: SearchBarProps) {
  const [term, setTerm] = useState(q);
  const [category, setCategory] = useState(categoryId);

  useEffect(() => {
    setTerm(q);
  }, [q]);

  useEffect(() => {
    setCategory(categoryId);
  }, [categoryId]);

  return (
    <form
      className="grid gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4 sm:grid-cols-[1fr_14rem_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ q: term.trim(), categoryId: category });
      }}
    >
      <div>
        <label htmlFor="catalog-q" className="sr-only">
          Search products
        </label>
        <input
          id="catalog-q"
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search tools by name or description…"
          className={controlClass}
        />
      </div>

      <div>
        <label htmlFor="catalog-category" className="sr-only">
          Category
        </label>
        <select
          id="catalog-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={controlClass}
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.nombre}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        Search
      </button>
    </form>
  );
}
