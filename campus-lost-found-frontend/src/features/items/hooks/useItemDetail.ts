import { useQuery } from "@tanstack/react-query";
import { getItemById } from "@/features/items/api/itemApi";

export function useItemDetail(itemId: string | undefined) {
  return useQuery({
    queryKey: ["items", "detail", itemId],
    queryFn: () => getItemById(itemId ?? ""),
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
