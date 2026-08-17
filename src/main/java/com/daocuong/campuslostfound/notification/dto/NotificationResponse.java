package com.daocuong.campuslostfound.notification.dto;

import com.daocuong.campuslostfound.notification.entity.NotificationType;
import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        NotificationType type,
        NotificationType notificationType,
        String title,
        String content,
        String message,
        String referenceType,
        Long referenceId,
        String dedupKey,
        boolean read,
        LocalDateTime readAt,
        LocalDateTime createdAt
) {
}
