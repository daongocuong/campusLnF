package com.daocuong.campuslostfound.report.controller;

import com.daocuong.campuslostfound.auth.security.UserPrincipal;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.report.dto.ReportResponse;
import com.daocuong.campuslostfound.report.service.ReportService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<PageResponse<ReportResponse>>> getMyReports(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ReportResponse> reports = reportService.getMyReports(principal.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "My reports retrieved successfully",
                PageResponse.from(reports)));
    }
}
