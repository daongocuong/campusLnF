import { useQuery } from "@tanstack/react-query";
import { getItemMatches } from "@/features/matching/api/matchingApi";

export function useItemMatches(
  itemId: number | string | undefined,
  page: number,
  size = 10,
) {
  return useQuery({
    queryKey: ["items", "matches", itemId, { page, size }],
    queryFn: () => getItemMatches(itemId ?? "", { page, size }),
    enabled: Boolean(itemId),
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
