import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type {
  CreateItemReportRequest,
  ReportResponse,
} from "@/features/reports/types/report.types";

interface ReportPageParams {
  page?: number;
  size?: number;
}

export function createItemReport(
  itemId: number | string,
  request: CreateItemReportRequest,
) {
  return unwrapApiResponse<ReportResponse>(
    axiosClient.post(endpoints.items.report(itemId), request),
  );
}

export function getMyReports(params: ReportPageParams = {}) {
  return unwrapApiResponse<PageResponse<ReportResponse>>(
    axiosClient.get(endpoints.reports.mine, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}
