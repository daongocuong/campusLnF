import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type {
  CategoryResponse,
  UniversityResponse,
} from "@/features/items/types/item.types";

export function getCategories() {
  return unwrapApiResponse<CategoryResponse[]>(
    axiosClient.get(endpoints.categories.list),
  );
}

export function getUniversities() {
  return unwrapApiResponse<UniversityResponse[]>(
    axiosClient.get(endpoints.universities.list),
  );
}
