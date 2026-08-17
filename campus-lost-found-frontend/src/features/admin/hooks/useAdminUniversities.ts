import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createAdminUniversity,
  deleteAdminUniversity,
  getAdminUniversities,
  updateAdminUniversity,
} from "@/features/admin/api/adminApi";
import type {
  CreateUniversityRequest,
  UpdateUniversityRequest,
} from "@/features/admin/types/admin.types";

const adminUniversitiesQueryKey = ["admin", "universities"] as const;

function useInvalidateUniversities() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: adminUniversitiesQueryKey }),
      queryClient.invalidateQueries({ queryKey: ["taxonomy", "universities"] }),
    ]);
  };
}

export function useAdminUniversities() {
  return useQuery({
    queryKey: adminUniversitiesQueryKey,
    queryFn: getAdminUniversities,
  });
}

export function useCreateAdminUniversity() {
  const invalidate = useInvalidateUniversities();

  return useMutation({
    mutationFn: (request: CreateUniversityRequest) =>
      createAdminUniversity(request),
    onSuccess: invalidate,
  });
}

export function useUpdateAdminUniversity() {
  const invalidate = useInvalidateUniversities();

  return useMutation({
    mutationFn: ({
      request,
      universityId,
    }: {
      universityId: number;
      request: UpdateUniversityRequest;
    }) => updateAdminUniversity(universityId, request),
    onSuccess: invalidate,
  });
}

export function useDeleteAdminUniversity() {
  const invalidate = useInvalidateUniversities();

  return useMutation({
    mutationFn: (universityId: number) => deleteAdminUniversity(universityId),
    onSuccess: invalidate,
  });
}
