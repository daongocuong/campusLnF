import { useQuery } from "@tanstack/react-query";
import { searchItems } from "@/features/items/api/itemApi";
import type { ItemSearchFilters } from "@/features/search/types/search.types";
import { toBackendSearchParams } from "@/features/search/utils/searchParams";

export function useSearchItems(filters: ItemSearchFilters) {
  return useQuery({
    queryKey: ["items", "search", filters],
    queryFn: () => searchItems(toBackendSearchParams(filters)),
    retry: (failureCount, error) => {
      const status = error instanceof Error && "status" in error
        ? Number(error.status)
        : undefined;

      if (status && status >= 400 && status < 500) {
        return false;
      }

      return failureCount < 1;
    },
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });
}
