package com.daocuong.campuslostfound.report.dto;

import com.daocuong.campuslostfound.report.entity.ReportStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReviewReportRequest(
        @NotNull(message = "Status is required")
        ReportStatus status,

        @Size(max = 1000, message = "Resolution note must not exceed 1000 characters")
        String resolutionNote
) {
}
