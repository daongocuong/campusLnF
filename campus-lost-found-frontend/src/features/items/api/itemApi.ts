import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type {
  CreateItemRequest,
  FeedItemsParams,
  ItemImage,
  ItemResponse,
  ItemSearchResponse,
  MyItemsParams,
  UpdateItemRequest,
} from "@/features/items/types/item.types";
import type { ItemSearchFilters } from "@/features/search/types/search.types";

const defaultFeedParams = {
  page: 0,
  size: 10,
  sort: "createdAt,desc",
} satisfies Required<Pick<FeedItemsParams, "page" | "size" | "sort">>;

export function getFeedItems(params: FeedItemsParams = {}) {
  return searchItems({
    ...defaultFeedParams,
    ...params,
  });
}

export function searchItems(params: Partial<ItemSearchFilters> = {}) {
  return unwrapApiResponse<PageResponse<ItemSearchResponse>>(
    axiosClient.get(endpoints.items.search, {
      params: {
        ...defaultFeedParams,
        ...params,
      },
    }),
  );
}

export function getItemById(id: number | string) {
  return unwrapApiResponse<ItemResponse>(axiosClient.get(endpoints.items.detail(id)));
}

export function createItem(request: CreateItemRequest) {
  return unwrapApiResponse<ItemResponse>(
    axiosClient.post(endpoints.items.create, request),
  );
}

export function updateItem(id: number | string, request: UpdateItemRequest) {
  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(endpoints.items.update(id), request),
  );
}

export function getMyItems(params: MyItemsParams = {}) {
  return unwrapApiResponse<PageResponse<ItemResponse>>(
    axiosClient.get(endpoints.items.myItems, {
      params: {
        page: 0,
        size: 10,
        sort: "createdAt,desc",
        ...params,
      },
    }),
  );
}

export function resolveItem(id: number | string) {
  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(endpoints.items.resolve(id)),
  );
}

export function closeItem(id: number | string) {
  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(endpoints.items.close(id)),
  );
}

export function uploadItemImage(id: number | string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  return unwrapApiResponse<ItemImage>(
    axiosClient.post(endpoints.items.uploadImage(id), formData),
  );
}
