import type {
  ItemStatus,
  PostType,
} from "@/features/items/types/item.types";

export interface ItemSearchFilters {
  keyword?: string;
  postType?: PostType;
  categoryId?: number;
  universityId?: number;
  fromDate?: string;
  toDate?: string;
  status?: ItemStatus;
  page: number;
  size: number;
  sort?: string;
}

export type SearchFilterPatch = Partial<Omit<ItemSearchFilters, "page">> & {
  page?: number;
};
