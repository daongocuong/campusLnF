package com.daocuong.campuslostfound.report.dto;

import com.daocuong.campuslostfound.item.dto.ItemSearchResponse;
import com.daocuong.campuslostfound.report.entity.ReportReason;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import com.daocuong.campuslostfound.user.dto.UserSummaryResponse;
import java.time.LocalDateTime;

public record ReportResponse(
        Long id,
        Long itemId,
        String itemTitle,
        ReportReason reason,
        String description,
        ReportStatus status,
        LocalDateTime createdAt,
        UserSummaryResponse reporter,
        ItemSearchResponse item,
        Long conversationId,
        UserSummaryResponse reportedUser,
        UserSummaryResponse reviewedBy,
        UserSummaryResponse handledBy,
        LocalDateTime reviewedAt,
        LocalDateTime handledAt,
        String resolutionNote,
        LocalDateTime updatedAt
) {
}
