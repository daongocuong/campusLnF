import { useQuery } from "@tanstack/react-query";
import {
  getCategories,
  getUniversities,
} from "@/features/items/api/taxonomyApi";

const taxonomyStaleTime = 10 * 60_000;

export function useCategories() {
  return useQuery({
    queryKey: ["taxonomy", "categories"],
    queryFn: getCategories,
    staleTime: taxonomyStaleTime,
    gcTime: 30 * 60_000,
  });
}

export function useUniversities() {
  return useQuery({
    queryKey: ["taxonomy", "universities"],
    queryFn: getUniversities,
    staleTime: taxonomyStaleTime,
    gcTime: 30 * 60_000,
  });
}
