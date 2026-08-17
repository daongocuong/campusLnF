package com.daocuong.campuslostfound.audit.repository;

import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("""
            select auditLog
            from AuditLog auditLog
            where (:actorId is null or auditLog.actorId = :actorId)
              and (:action is null or auditLog.action = :action)
              and (:entityType is null or auditLog.entityType = :entityType)
            """)
    Page<AuditLog> findByFilters(
            @Param("actorId") Long actorId,
            @Param("action") AuditAction action,
            @Param("entityType") String entityType,
            Pageable pageable);
}
