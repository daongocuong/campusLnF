package com.daocuong.campuslostfound.report.dto;

import com.daocuong.campuslostfound.report.entity.ReportReason;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateItemReportRequest(
        @NotNull(message = "Reason is required")
        ReportReason reason,

        @Size(max = 1000, message = "Description must not exceed 1000 characters")
        String description
) {
}
