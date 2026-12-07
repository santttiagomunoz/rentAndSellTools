import type { SortOption } from "./types";

export type CatalogMode = "basic" | "advanced";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "recientes", label: "Newest" },
  { value: "precio_asc", label: "Price: low to high" },
  { value: "precio_desc", label: "Price: high to low" },
  { value: "nombre_asc", label: "Name: A to Z" },
  { value: "nombre_desc", label: "Name: Z to A" },
];

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

export interface CatalogUrlState {
  mode: CatalogMode;
  q: string;
  categoryId: string;
  page: number;
  sort: SortOption;
  priceMin?: number;
  priceMax?: number;
  stockMin?: number;
  inStock: boolean;
  attrs: Record<string, string>;
}

function parseOptionalNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseSort(value: string | null): SortOption {
  if (value && (SORT_VALUES as string[]).includes(value)) {
    return value as SortOption;
  }
  return "recientes";
}

function parseAttributes(value: string | null): Record<string, string> {
  if (!value) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const attrs: Record<string, string> = {};
      for (const [key, raw] of Object.entries(parsed as Record<string, unknown>)) {
        if (raw !== undefined && raw !== null) {
          attrs[key] = String(raw);
        }
      }
      return attrs;
    }
  } catch {
    // Ignore malformed attrs and treat it as no attribute filter.
  }
  return {};
}

export function parseCatalogParams(params: URLSearchParams): CatalogUrlState {
  const pageValue = Number(params.get("page") ?? "1");
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;

  return {
    mode: params.get("mode") === "advanced" ? "advanced" : "basic",
    q: params.get("q") ?? "",
    categoryId: params.get("categoryId") ?? "",
    page,
    sort: parseSort(params.get("sort")),
    priceMin: parseOptionalNumber(params.get("priceMin")),
    priceMax: parseOptionalNumber(params.get("priceMax")),
    stockMin: parseOptionalNumber(params.get("stockMin")),
    inStock: params.get("inStock") === "true",
    attrs: parseAttributes(params.get("attrs")),
  };
}
