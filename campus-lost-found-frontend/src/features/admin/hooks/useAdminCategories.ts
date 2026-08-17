import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createAdminCategory,
  updateAdminCategory,
} from "@/features/admin/api/adminApi";
import type {
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "@/features/admin/types/admin.types";

function useInvalidateCategories() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["taxonomy", "categories"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "audit-logs"] }),
    ]);
  };
}

export function useCreateAdminCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: (request: CreateCategoryRequest) => createAdminCategory(request),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminCategory() {
  const invalidate = useInvalidateCategories();

  return useMutation({
    mutationFn: ({
      categoryId,
      request,
    }: {
      categoryId: number;
      request: UpdateCategoryRequest;
    }) => updateAdminCategory(categoryId, request),
    onSuccess: invalidate,
  });
}
