import { axiosClient, unwrapApiResponse } from "@/api/axiosClient";
import { endpoints } from "@/api/endpoints";
import type { PageResponse } from "@/types/api";
import type { ItemResponse } from "@/features/items/types/item.types";
import type { ReportResponse } from "@/features/reports/types/report.types";
import type {
  ModerateItemRequest,
  ModerationScope,
  RejectItemRequest,
  ReviewReportRequest,
  StaffItemsParams,
  StaffReportsParams,
} from "@/features/staff/types/staff.types";

const itemModerationEndpoints = {
  admin: endpoints.admin,
  staff: endpoints.staff,
} as const;

function getItemModerationEndpoints(scope: ModerationScope) {
  return itemModerationEndpoints[scope];
}

export function getStaffItems(
  params: StaffItemsParams = {},
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<PageResponse<ItemResponse>>(
    axiosClient.get(scopedEndpoints.items, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function getPendingStaffItems(
  params: Pick<StaffItemsParams, "page" | "size"> = {},
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<PageResponse<ItemResponse>>(
    axiosClient.get(scopedEndpoints.pendingItems, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function getStaffItem(
  id: number | string,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.get(scopedEndpoints.itemDetail(id)),
  );
}

export function moderateStaffItem(
  id: number | string,
  request: ModerateItemRequest,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(scopedEndpoints.moderateItem(id), request),
  );
}

export function approveStaffItem(
  id: number | string,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(scopedEndpoints.approveItem(id)),
  );
}

export function rejectStaffItem(
  id: number | string,
  request: RejectItemRequest,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(scopedEndpoints.rejectItem(id), request),
  );
}

export function hideStaffItem(
  id: number | string,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.patch(scopedEndpoints.hideItem(id)),
  );
}

export function deleteStaffItem(
  id: number | string,
  scope: ModerationScope = "staff",
) {
  const scopedEndpoints = getItemModerationEndpoints(scope);

  return unwrapApiResponse<ItemResponse>(
    axiosClient.delete(scopedEndpoints.deleteItem(id)),
  );
}

export function getStaffReports(params: StaffReportsParams = {}) {
  return unwrapApiResponse<PageResponse<ReportResponse>>(
    axiosClient.get(endpoints.staff.reports, {
      params: {
        page: 0,
        size: 20,
        ...params,
      },
    }),
  );
}

export function getStaffReport(id: number | string) {
  return unwrapApiResponse<ReportResponse>(
    axiosClient.get(endpoints.staff.reportDetail(id)),
  );
}

export function reviewStaffReport(id: number | string, request: ReviewReportRequest) {
  return unwrapApiResponse<ReportResponse>(
    axiosClient.patch(endpoints.staff.reviewReport(id), request),
  );
}

export function resolveStaffReport(id: number | string) {
  return unwrapApiResponse<ReportResponse>(
    axiosClient.patch(endpoints.staff.resolveReport(id)),
  );
}

export function dismissStaffReport(id: number | string) {
  return unwrapApiResponse<ReportResponse>(
    axiosClient.patch(endpoints.staff.dismissReport(id)),
  );
}
