import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createItemReport } from "@/features/reports/api/reportApi";
import type { CreateItemReportRequest } from "@/features/reports/types/report.types";

export function useCreateItemReport(itemId: number | string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateItemReportRequest) =>
      createItemReport(itemId, request),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports", "me"] });
    },
  });
}
