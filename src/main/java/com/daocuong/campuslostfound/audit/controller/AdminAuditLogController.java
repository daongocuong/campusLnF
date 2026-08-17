package com.daocuong.campuslostfound.audit.controller;

import com.daocuong.campuslostfound.audit.dto.AuditLogResponse;
import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.service.AuditLogService;
import com.daocuong.campuslostfound.common.response.ApiResponse;
import com.daocuong.campuslostfound.common.response.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/audit-logs")
public class AdminAuditLogController {

    private final AuditLogService auditLogService;

    public AdminAuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<AuditLogResponse>>> getAuditLogs(
            @RequestParam(required = false) Long actorId,
            @RequestParam(required = false) AuditAction action,
            @RequestParam(required = false) String entityType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<AuditLogResponse> auditLogs = auditLogService.getAuditLogs(actorId, action, entityType, page, size);
        return ResponseEntity.ok(ApiResponse.success(
                "Audit logs retrieved successfully",
                PageResponse.from(auditLogs)));
    }
}
