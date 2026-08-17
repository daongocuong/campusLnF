import { useInfiniteQuery } from "@tanstack/react-query";
import { getMyItems } from "@/features/items/api/itemApi";
import type {
  ItemStatus,
  PostType,
} from "@/features/items/types/item.types";

const myPostsPageSize = 10;

interface UseMyItemsParams {
  postType?: PostType;
  status?: ItemStatus;
}

export function useMyItems(params: UseMyItemsParams) {
  return useInfiniteQuery({
    queryKey: ["items", "my", params],
    queryFn: ({ pageParam }) =>
      getMyItems({
        page: pageParam,
        size: myPostsPageSize,
        sort: "createdAt,desc",
        ...params,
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
