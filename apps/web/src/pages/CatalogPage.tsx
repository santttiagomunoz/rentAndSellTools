import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AdvancedFilters,
  type AdvancedFilterValues,
} from "../components/AdvancedFilters";
import { Pagination } from "../components/Pagination";
import { ProductGrid } from "../components/ProductGrid";
import { SearchBar } from "../components/SearchBar";
import {
  useAdvancedSearch,
  useBasicSearch,
  useCategories,
} from "../hooks/useCatalog";
import { parseCatalogParams } from "../lib/searchParams";
import type { AdvancedSearchParams, BasicSearchParams } from "../lib/types";

const PAGE_SIZE = 12;

const modeButtonClass = (active: boolean) =>
  `rounded-md px-4 py-1.5 text-sm font-medium transition ${
    active
      ? "bg-amber-500 text-slate-950"
      : "text-slate-300 hover:text-slate-100"
  }`;

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const state = useMemo(() => parseCatalogParams(searchParams), [searchParams]);

  const categoriesQuery = useCategories();

  const attrsKey = JSON.stringify(state.attrs);

  const basicParams = useMemo<BasicSearchParams>(
    () => ({
      q: state.q || undefined,
      categoryId: state.categoryId || undefined,
      page: state.page,
      pageSize: PAGE_SIZE,
    }),
    [state.q, state.categoryId, state.page],
  );

  const advancedParams = useMemo<AdvancedSearchParams>(
    () => ({
      q: state.q || undefined,
      categoryId: state.categoryId || undefined,
      priceMin: state.priceMin,
      priceMax: state.priceMax,
      stockMin: state.stockMin,
      inStock: state.inStock || undefined,
      attrs: Object.keys(state.attrs).length > 0 ? state.attrs : undefined,
      sort: state.sort,
      page: state.page,
      pageSize: PAGE_SIZE,
    }),
    [
      state.q,
      state.categoryId,
      state.priceMin,
      state.priceMax,
      state.stockMin,
      state.inStock,
      state.sort,
      state.page,
      attrsKey,
    ],
  );

  const basicQuery = useBasicSearch(basicParams, state.mode === "basic");
  const advancedQuery = useAdvancedSearch(
    advancedParams,
    state.mode === "advanced",
  );
  const activeQuery = state.mode === "advanced" ? advancedQuery : basicQuery;

  const products = activeQuery.data?.data ?? [];
  const total = activeQuery.data?.total ?? 0;

  const filterValues = useMemo<AdvancedFilterValues>(
    () => ({
      priceMin: state.priceMin,
      priceMax: state.priceMax,
      stockMin: state.stockMin,
      inStock: state.inStock,
      sort: state.sort,
      attrs: state.attrs,
    }),
    [
      state.priceMin,
      state.priceMax,
      state.stockMin,
      state.inStock,
      state.sort,
      attrsKey,
    ],
  );

  const commit = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    setSearchParams(next);
  };

  const setMode = (mode: "basic" | "advanced") => {
    commit({
      mode: mode === "advanced" ? "advanced" : undefined,
      page: undefined,
    });
  };

  const handleSearch = (values: { q: string; categoryId: string }) => {
    commit({
      q: values.q || undefined,
      categoryId: values.categoryId || undefined,
      page: undefined,
    });
  };

  const handleApply = (values: AdvancedFilterValues) => {
    commit({
      priceMin:
        values.priceMin !== undefined ? String(values.priceMin) : undefined,
      priceMax:
        values.priceMax !== undefined ? String(values.priceMax) : undefined,
      stockMin:
        values.stockMin !== undefined ? String(values.stockMin) : undefined,
      inStock: values.inStock ? "true" : undefined,
      sort: values.sort !== "recientes" ? values.sort : undefined,
      attrs:
        Object.keys(values.attrs).length > 0
          ? JSON.stringify(values.attrs)
          : undefined,
      page: undefined,
    });
  };

  const handleReset = () => {
    commit({
      priceMin: undefined,
      priceMax: undefined,
      stockMin: undefined,
      inStock: undefined,
      sort: undefined,
      attrs: undefined,
      page: undefined,
    });
  };

  const errorMessage =
    activeQuery.error instanceof Error ? activeQuery.error.message : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 space-y-1">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-400">
          Catalog
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Find the right tool
        </h1>
        <p className="text-sm text-slate-400">
          Browse tools for sale. Search by name, category, price, stock, and
          attributes.
        </p>
      </header>

      <div
        className="mb-4 inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1"
        role="tablist"
        aria-label="Search mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={state.mode === "basic"}
          onClick={() => setMode("basic")}
          className={modeButtonClass(state.mode === "basic")}
        >
          Basic
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={state.mode === "advanced"}
          onClick={() => setMode("advanced")}
          className={modeButtonClass(state.mode === "advanced")}
        >
          Advanced
        </button>
      </div>

      <div className="space-y-4">
        <SearchBar
          q={state.q}
          categoryId={state.categoryId}
          categories={categoriesQuery.data ?? []}
          onSubmit={handleSearch}
        />

        {state.mode === "advanced" && (
          <AdvancedFilters
            values={filterValues}
            onApply={handleApply}
            onReset={handleReset}
          />
        )}

        <p className="pt-2 text-sm text-slate-400">
          {activeQuery.isLoading ? (
            "Loading products…"
          ) : (
            <>
              <span className="font-semibold text-slate-200">{total}</span>{" "}
              {total === 1 ? "product" : "products"} found
            </>
          )}
        </p>

        <ProductGrid
          products={products}
          isLoading={activeQuery.isLoading}
          isError={activeQuery.isError}
          errorMessage={errorMessage}
          onRetry={() => {
            void activeQuery.refetch();
          }}
        />

        {!activeQuery.isLoading && !activeQuery.isError && (
          <Pagination
            page={state.page}
            pageSize={PAGE_SIZE}
            total={total}
            onPageChange={(page) =>
              commit({ page: page > 1 ? String(page) : undefined })
            }
          />
        )}
      </div>
    </div>
  );
}
