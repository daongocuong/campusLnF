import { useQuery } from "@tanstack/react-query";
import { getMyItems } from "@/features/items/api/itemApi";

export function useMatchSourceItems() {
  return useQuery({
    queryKey: ["items", "my", "matching-sources"],
    queryFn: () =>
      getMyItems({
        page: 0,
        size: 50,
        sort: "createdAt,desc",
        status: "ACTIVE",
      }),
    select: (page) =>
      page.content.filter(
        (item) => item.status === "ACTIVE" && item.moderationStatus === "VISIBLE",
      ),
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
