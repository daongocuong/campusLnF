package com.daocuong.campuslostfound.audit.service;

import com.daocuong.campuslostfound.audit.dto.AuditLogResponse;
import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.entity.AuditLog;
import com.daocuong.campuslostfound.audit.repository.AuditLogRepository;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLogService {

    private static final int MAX_PAGE_SIZE = 100;

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public AuditLog log(
            User actor,
            AuditAction action,
            String entityType,
            Long entityId,
            String description) {
        AuditLog auditLog = new AuditLog();
        if (actor != null) {
            auditLog.setActorId(actor.getId());
            auditLog.setActorEmail(actor.getEmail());
        }
        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDescription(trimToLength(description, 1000));
        return auditLogRepository.save(auditLog);
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> getAuditLogs(
            Long actorId,
            AuditAction action,
            String entityType,
            int page,
            int size) {
        validatePageRequest(page, size);
        return auditLogRepository.findByFilters(
                        actorId,
                        action,
                        trimToNull(entityType),
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(this::toResponse);
    }

    private AuditLogResponse toResponse(AuditLog auditLog) {
        return new AuditLogResponse(
                auditLog.getId(),
                auditLog.getActorId(),
                auditLog.getActorEmail(),
                auditLog.getAction(),
                auditLog.getEntityType(),
                auditLog.getEntityId(),
                auditLog.getDescription(),
                auditLog.getCreatedAt());
    }

    private void validatePageRequest(int page, int size) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
    }

    private String trimToLength(String value, int maxLength) {
        String trimmed = trimToNull(value);
        if (trimmed == null || trimmed.length() <= maxLength) {
            return trimmed;
        }
        return trimmed.substring(0, maxLength);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
