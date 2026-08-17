import type { ItemSearchFilters, SearchFilterPatch } from "@/features/search/types/search.types";
import type { ItemStatus, PostType } from "@/features/items/types/item.types";

const defaultPageSize = 10;
const supportedPostTypes = new Set<PostType>(["LOST", "FOUND"]);
const supportedStatuses = new Set<ItemStatus>([
  "ACTIVE",
  "RESOLVED",
  "EXPIRED",
  "CLOSED",
]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function parsePositiveNumber(value: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parsePage(value: string | null) {
  if (!value) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0;
}

function parseDate(value: string | null) {
  if (!value || !datePattern.test(value)) {
    return undefined;
  }

  return value;
}

function parsePostType(value: string | null) {
  return value && supportedPostTypes.has(value as PostType)
    ? (value as PostType)
    : undefined;
}

function parseStatus(value: string | null) {
  return value && supportedStatuses.has(value as ItemStatus)
    ? (value as ItemStatus)
    : undefined;
}

function cleanText(value: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function parseSearchFilters(params: URLSearchParams): ItemSearchFilters {
  const keyword = cleanText(params.get("keyword") ?? params.get("q"));

  return {
    keyword,
    postType: parsePostType(params.get("postType")),
    categoryId: parsePositiveNumber(params.get("categoryId")),
    universityId: parsePositiveNumber(params.get("universityId")),
    fromDate: parseDate(params.get("fromDate")),
    toDate: parseDate(params.get("toDate")),
    status: parseStatus(params.get("status")),
    page: parsePage(params.get("page")),
    size: defaultPageSize,
    sort: cleanText(params.get("sort")) ?? "createdAt,desc",
  };
}

export function buildSearchParams(filters: ItemSearchFilters | SearchFilterPatch) {
  const params = new URLSearchParams();

  if (filters.keyword) {
    params.set("keyword", filters.keyword);
  }
  if (filters.postType) {
    params.set("postType", filters.postType);
  }
  if (filters.categoryId) {
    params.set("categoryId", String(filters.categoryId));
  }
  if (filters.universityId) {
    params.set("universityId", String(filters.universityId));
  }
  if (filters.fromDate) {
    params.set("fromDate", filters.fromDate);
  }
  if (filters.toDate) {
    params.set("toDate", filters.toDate);
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.page && filters.page > 0) {
    params.set("page", String(filters.page));
  }
  if (filters.sort && filters.sort !== "createdAt,desc") {
    params.set("sort", filters.sort);
  }

  return params;
}

export function toBackendSearchParams(filters: ItemSearchFilters) {
  return {
    keyword: filters.keyword,
    postType: filters.postType,
    categoryId: filters.categoryId,
    universityId: filters.universityId,
    fromDate: filters.fromDate,
    toDate: filters.toDate,
    status: filters.status,
    page: filters.page,
    size: filters.size,
    sort: filters.sort,
  };
}
