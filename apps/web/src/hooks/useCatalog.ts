import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  ApiError,
  fetchAdvancedSearch,
  fetchBasicSearch,
  fetchCategories,
  fetchProduct,
} from "../lib/api";
import type { AdvancedSearchParams, BasicSearchParams } from "../lib/types";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
  });
}

export function useBasicSearch(
  params: BasicSearchParams,
  enabled = true,
) {
  return useQuery({
    queryKey: ["search", "basic", params],
    queryFn: () => fetchBasicSearch(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useAdvancedSearch(
  params: AdvancedSearchParams,
  enabled = true,
) {
  return useQuery({
    queryKey: ["search", "advanced", params],
    queryFn: () => fetchAdvancedSearch(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ["product", slug ?? ""],
    queryFn: () => fetchProduct(slug as string),
    enabled: Boolean(slug),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
