package com.daocuong.campuslostfound.audit.dto;

import com.daocuong.campuslostfound.audit.entity.AuditAction;
import java.time.LocalDateTime;

public record AuditLogResponse(
        Long id,
        Long actorId,
        String actorEmail,
        AuditAction action,
        String entityType,
        Long entityId,
        String description,
        LocalDateTime createdAt
) {
}
