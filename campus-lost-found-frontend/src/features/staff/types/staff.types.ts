import type {
  ItemResponse,
  ItemStatus,
  ModerationStatus,
} from "@/features/items/types/item.types";
import type {
  ReportResponse,
  ReportStatus,
} from "@/features/reports/types/report.types";

export type ModerationAction = "HIDE" | "RESTORE";

export type ModerationScope = "staff" | "admin";

export interface StaffItemsParams {
  moderationStatus?: ModerationStatus;
  status?: ItemStatus;
  page?: number;
  size?: number;
}

export interface ModerateItemRequest {
  action: ModerationAction;
  reason: string;
}

export interface RejectItemRequest {
  reason: string;
}

export interface StaffReportsParams {
  status?: ReportStatus;
  page?: number;
  size?: number;
}

export interface ReviewReportRequest {
  status: Exclude<ReportStatus, "OPEN">;
  resolutionNote?: string | null;
}

export type StaffItemResponse = ItemResponse;
export type StaffReportResponse = ReportResponse;
