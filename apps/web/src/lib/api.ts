import type {
  AdvancedSearchParams,
  BasicSearchParams,
  Category,
  Paginated,
  Product,
} from "./types";

// Empty base keeps requests relative, so Vite's dev proxy forwards "/api/*"
// to the NestJS server on port 3000.
const API_BASE = "";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type QueryValue = string | number | boolean | null | undefined;

export function buildQueryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: unknown };
    const message = body?.message;
    if (typeof message === "string") {
      return message;
    }
    if (Array.isArray(message)) {
      return message.map(String).join(", ");
    }
  } catch {
    // Response had no JSON body; fall back to the status message.
  }
  return `Request failed with status ${response.status}`;
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
}

export function fetchCategories(): Promise<Category[]> {
  return request<Category[]>("/api/categories");
}

export function fetchProducts(
  page = 1,
  pageSize = 12,
): Promise<Paginated<Product>> {
  return request<Paginated<Product>>(
    `/api/products${buildQueryString({ page, pageSize })}`,
  );
}

export function fetchProduct(slug: string): Promise<Product> {
  return request<Product>(`/api/products/${encodeURIComponent(slug)}`);
}

export function fetchBasicSearch(
  params: BasicSearchParams,
): Promise<Paginated<Product>> {
  const query = buildQueryString({
    q: params.q,
    categoryId: params.categoryId,
    page: params.page,
    pageSize: params.pageSize,
  });
  return request<Paginated<Product>>(`/api/search/basic${query}`);
}

export function fetchAdvancedSearch(
  params: AdvancedSearchParams,
): Promise<Paginated<Product>> {
  const query: Record<string, QueryValue> = {
    q: params.q,
    categoryId: params.categoryId,
    priceMin: params.priceMin,
    priceMax: params.priceMax,
    stockMin: params.stockMin,
    inStock: params.inStock,
    sort: params.sort,
    page: params.page,
    pageSize: params.pageSize,
  };

  // Filter values come from text inputs, so they are serialized as strings.
  // The API matches them against the stored JSON attribute values, which is
  // fine for the demo data because those attributes are string-typed.
  if (params.attrs && Object.keys(params.attrs).length > 0) {
    query.attrs = JSON.stringify(params.attrs);
  }

  return request<Paginated<Product>>(`/api/search/advanced${buildQueryString(query)}`);
}
