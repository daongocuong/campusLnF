package com.daocuong.campuslostfound.notification.service;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.notification.dto.NotificationResponse;
import com.daocuong.campuslostfound.notification.dto.UnreadNotificationCountResponse;
import com.daocuong.campuslostfound.notification.entity.Notification;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.user.entity.User;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private static final int MAX_PAGE_SIZE = 100;

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public Notification createNotification(
            User recipient,
            NotificationType notificationType,
            String title,
            String message,
            String referenceType,
            Long referenceId) {
        return createNotification(recipient, notificationType, title, message, referenceType, referenceId, null);
    }

    @Transactional
    public Notification createNotification(
            User recipient,
            NotificationType notificationType,
            String title,
            String message,
            String referenceType,
            Long referenceId,
            String dedupKey) {
        if (dedupKey != null) {
            return notificationRepository.findByDedupKey(dedupKey)
                    .orElseGet(() -> saveNotification(
                            recipient,
                            notificationType,
                            title,
                            message,
                            referenceType,
                            referenceId,
                            dedupKey));
        }
        return saveNotification(recipient, notificationType, title, message, referenceType, referenceId, null);
    }

    private Notification saveNotification(
            User recipient,
            NotificationType notificationType,
            String title,
            String message,
            String referenceType,
            Long referenceId,
            String dedupKey) {
        Notification notification = new Notification();
        notification.setRecipientUser(recipient);
        notification.setNotificationType(notificationType);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setReferenceType(referenceType);
        notification.setReferenceId(referenceId);
        notification.setDedupKey(dedupKey);
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getNotifications(Long currentUserId, int page, int size) {
        validatePageRequest(page, size);
        return notificationRepository.findByRecipientUser_Id(
                        currentUserId,
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public UnreadNotificationCountResponse getUnreadCount(Long currentUserId) {
        return new UnreadNotificationCountResponse(
                notificationRepository.countByRecipientUser_IdAndReadFalse(currentUserId));
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, Long currentUserId) {
        Notification notification = notificationRepository.findByIdAndRecipientUser_Id(notificationId, currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        markRead(notification);
        return toResponse(notification);
    }

    @Transactional
    public UnreadNotificationCountResponse markAllRead(Long currentUserId) {
        notificationRepository.findByRecipientUser_IdAndReadFalse(currentUserId)
                .forEach(this::markRead);
        return getUnreadCount(currentUserId);
    }

    private void markRead(Notification notification) {
        if (!Boolean.TRUE.equals(notification.getRead())) {
            notification.setRead(true);
            notification.setReadAt(LocalDateTime.now(ZoneOffset.UTC));
        }
    }

    private NotificationResponse toResponse(Notification notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getNotificationType(),
                notification.getNotificationType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getMessage(),
                notification.getReferenceType(),
                notification.getReferenceId(),
                notification.getDedupKey(),
                Boolean.TRUE.equals(notification.getRead()),
                notification.getReadAt(),
                notification.getCreatedAt());
    }

    private void validatePageRequest(int page, int size) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
    }
}
