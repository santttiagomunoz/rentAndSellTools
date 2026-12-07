import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { SORT_OPTIONS } from "../lib/searchParams";
import type { SortOption } from "../lib/types";

export interface AdvancedFilterValues {
  priceMin?: number;
  priceMax?: number;
  stockMin?: number;
  inStock: boolean;
  sort: SortOption;
  attrs: Record<string, string>;
}

interface AdvancedFiltersProps {
  values: AdvancedFilterValues;
  onApply: (values: AdvancedFilterValues) => void;
  onReset: () => void;
}

interface AttributeRow {
  id: number;
  key: string;
  value: string;
}

let rowIdCounter = 0;

function nextRowId(): number {
  rowIdCounter += 1;
  return rowIdCounter;
}

function toRows(attrs: Record<string, string>): AttributeRow[] {
  return Object.entries(attrs).map(([key, value]) => ({
    id: nextRowId(),
    key,
    value,
  }));
}

function parseNumberInput(value: string): number | undefined {
  if (value.trim() === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseIntInput(value: string): number | undefined {
  const parsed = parseNumberInput(value);
  return parsed !== undefined ? Math.trunc(parsed) : undefined;
}

const controlClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400";

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-slate-400">{label}</span>
      {children}
    </label>
  );
}

export function AdvancedFilters({
  values,
  onApply,
  onReset,
}: AdvancedFiltersProps) {
  const [open, setOpen] = useState(true);
  const [priceMin, setPriceMin] = useState(
    values.priceMin !== undefined ? String(values.priceMin) : "",
  );
  const [priceMax, setPriceMax] = useState(
    values.priceMax !== undefined ? String(values.priceMax) : "",
  );
  const [stockMin, setStockMin] = useState(
    values.stockMin !== undefined ? String(values.stockMin) : "",
  );
  const [inStock, setInStock] = useState(values.inStock);
  const [sort, setSort] = useState<SortOption>(values.sort);
  const [rows, setRows] = useState<AttributeRow[]>(() =>
    toRows(values.attrs),
  );

  useEffect(() => {
    setPriceMin(values.priceMin !== undefined ? String(values.priceMin) : "");
    setPriceMax(values.priceMax !== undefined ? String(values.priceMax) : "");
    setStockMin(values.stockMin !== undefined ? String(values.stockMin) : "");
    setInStock(values.inStock);
    setSort(values.sort);
    setRows(toRows(values.attrs));
  }, [values]);

  const updateRow = (id: number, patch: Partial<AttributeRow>) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  };

  const removeRow = (id: number) => {
    setRows((current) => current.filter((row) => row.id !== id));
  };

  const addRow = () => {
    setRows((current) => [...current, { id: nextRowId(), key: "", value: "" }]);
  };

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const attrs: Record<string, string> = {};
    for (const row of rows) {
      const key = row.key.trim();
      if (key) {
        attrs[key] = row.value.trim();
      }
    }

    onApply({
      priceMin: parseNumberInput(priceMin),
      priceMax: parseNumberInput(priceMax),
      stockMin: parseIntInput(stockMin),
      inStock,
      sort,
      attrs,
    });
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="advanced-filters-panel"
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <span className="text-sm font-semibold text-slate-100">
          Advanced filters
        </span>
        <span
          className={`text-slate-400 transition ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          ▾
        </span>
      </button>

      {open && (
        <form
          id="advanced-filters-panel"
          onSubmit={handleApply}
          className="space-y-5 border-t border-slate-800 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Min price">
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={priceMin}
                onChange={(event) => setPriceMin(event.target.value)}
                placeholder="0"
                className={controlClass}
              />
            </Field>
            <Field label="Max price">
              <input
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                value={priceMax}
                onChange={(event) => setPriceMax(event.target.value)}
                placeholder="Any"
                className={controlClass}
              />
            </Field>
            <Field label="Min stock">
              <input
                type="number"
                min={0}
                step="1"
                inputMode="numeric"
                value={stockMin}
                onChange={(event) => setStockMin(event.target.value)}
                placeholder="0"
                className={controlClass}
              />
            </Field>
            <Field label="Sort by">
              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as SortOption)
                }
                className={controlClass}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(event) => setInStock(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-amber-500 focus:ring-amber-400"
            />
            In stock only
          </label>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-300">
                Attribute filters
              </p>
              <button
                type="button"
                onClick={addRow}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-400 hover:text-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                + Add attribute
              </button>
            </div>

            {rows.length === 0 ? (
              <p className="text-xs text-slate-500">
                Match extra attributes such as power=850W. Add a row to filter.
              </p>
            ) : (
              <div className="space-y-2">
                {rows.map((row) => (
                  <div
                    key={row.id}
                    className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"
                  >
                    <input
                      type="text"
                      value={row.key}
                      onChange={(event) =>
                        updateRow(row.id, { key: event.target.value })
                      }
                      placeholder="Attribute (e.g. power)"
                      aria-label="Attribute name"
                      className={controlClass}
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(event) =>
                        updateRow(row.id, { value: event.target.value })
                      }
                      placeholder="Value (e.g. 850W)"
                      aria-label="Attribute value"
                      className={controlClass}
                    />
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      aria-label="Remove attribute filter"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:border-rose-400 hover:text-rose-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onReset}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Reset
            </button>
            <button
              type="submit"
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Apply filters
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
