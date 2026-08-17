package com.daocuong.campuslostfound.report.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.report.dto.ReportResponse;
import com.daocuong.campuslostfound.report.dto.ReviewReportRequest;
import com.daocuong.campuslostfound.report.entity.ReportStatus;
import com.daocuong.campuslostfound.report.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/staff/reports")
public class StaffReportController {

    private final ReportService reportService;

    public StaffReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ReportResponse>>> getReports(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ReportResponse> reports = reportService.getReports(status, page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Reports retrieved successfully",
                PageResponse.from(reports)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ReportResponse>> getReport(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Report retrieved successfully",
                reportService.getReport(id)));
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<ApiResponse<ReportResponse>> reviewReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ReviewReportRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                "Report reviewed successfully",
                reportService.reviewReport(id, principal.getId(), request)));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ApiResponse<ReportResponse>> resolveReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Report resolved successfully",
                reportService.resolveReport(id, principal.getId())));
    }

    @PatchMapping("/{id}/dismiss")
    public ResponseEntity<ApiResponse<ReportResponse>> dismissReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                "Report dismissed successfully",
                reportService.dismissReport(id, principal.getId())));
    }
}
