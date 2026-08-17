import type { ItemSearchResponse } from "@/features/items/types/item.types";

export type ReportReason =
  | "SPAM"
  | "SCAM"
  | "INAPPROPRIATE_CONTENT"
  | "PERSONAL_INFORMATION"
  | "DUPLICATE"
  | "MISLEADING_INFORMATION"
  | "OTHER";

export type ReportStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "REJECTED";

export interface UserSummary {
  id: number;
  fullName: string;
}

export interface CreateItemReportRequest {
  reason: ReportReason;
  description?: string | null;
}

export interface ReportResponse {
  id: number;
  itemId: number | null;
  itemTitle: string | null;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  reporter: UserSummary | null;
  item: ItemSearchResponse | null;
  conversationId: number | null;
  reportedUser: UserSummary | null;
  reviewedBy: UserSummary | null;
  handledBy: UserSummary | null;
  reviewedAt: string | null;
  handledAt: string | null;
  resolutionNote: string | null;
  updatedAt: string;
}
