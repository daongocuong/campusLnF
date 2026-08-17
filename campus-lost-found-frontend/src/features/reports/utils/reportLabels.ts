import type {
  ReportReason,
  ReportStatus,
} from "@/features/reports/types/report.types";

export const reportReasonOptions: Array<{
  value: ReportReason;
  label: string;
  description: string;
}> = [
  {
    value: "SPAM",
    label: "Nội dung spam",
    description: "Bài đăng lặp lại, quảng cáo hoặc không liên quan.",
  },
  {
    value: "SCAM",
    label: "Có dấu hiệu lừa đảo",
    description: "Người đăng yêu cầu tiền, thông tin nhạy cảm hoặc có hành vi bất thường.",
  },
  {
    value: "INAPPROPRIATE_CONTENT",
    label: "Nội dung không phù hợp",
    description: "Ngôn từ, hình ảnh hoặc nội dung không phù hợp với môi trường campus.",
  },
  {
    value: "PERSONAL_INFORMATION",
    label: "Công khai thông tin cá nhân",
    description: "Bài đăng để lộ thông tin riêng tư của người khác.",
  },
  {
    value: "DUPLICATE",
    label: "Bài đăng trùng lặp",
    description: "Nội dung này đã được đăng trước đó.",
  },
  {
    value: "MISLEADING_INFORMATION",
    label: "Thông tin sai lệch",
    description: "Mô tả, địa điểm hoặc thông tin trong bài có dấu hiệu không đúng.",
  },
  {
    value: "OTHER",
    label: "Lý do khác",
    description: "Vấn đề khác cần nhân viên xem xét.",
  },
];

export const reportStatusLabels: Record<ReportStatus, string> = {
  OPEN: "Đang chờ xử lý",
  IN_REVIEW: "Đang xem xét",
  RESOLVED: "Đã xử lý",
  REJECTED: "Không chấp nhận",
};

export function getReportReasonLabel(reason: ReportReason) {
  return reportReasonOptions.find((option) => option.value === reason)?.label ?? reason;
}
