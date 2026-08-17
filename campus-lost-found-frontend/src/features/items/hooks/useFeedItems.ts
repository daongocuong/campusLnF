import { useInfiniteQuery } from "@tanstack/react-query";
import { getFeedItems } from "@/features/items/api/itemApi";

const feedPageSize = 10;

export function useFeedItems() {
  return useInfiniteQuery({
    queryKey: ["items", "feed", { size: feedPageSize }],
    queryFn: ({ pageParam }) =>
      getFeedItems({
        page: pageParam,
        size: feedPageSize,
        sort: "createdAt,desc",
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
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
