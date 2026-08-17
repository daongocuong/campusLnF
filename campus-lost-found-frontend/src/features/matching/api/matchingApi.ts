import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type { ItemMatchResponse } from "@/features/matching/types/matching.types";

export function getItemMatches(
  itemId: number | string,
  params: { page?: number; size?: number } = {},
) {
  return unwrapApiResponse<PageResponse<ItemMatchResponse>>(
    axiosClient.get(endpoints.items.matches(itemId), {
      params: {
        page: 0,
        size: 10,
        ...params,
      },
    }),
  );
}
