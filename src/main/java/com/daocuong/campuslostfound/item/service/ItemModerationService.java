package com.daocuong.campuslostfound.item.service;

import com.daocuong.campuslostfound.audit.entity.AuditAction;
import com.daocuong.campuslostfound.audit.service.AuditLogService;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.conversation.repository.ConversationRepository;
import com.daocuong.campuslostfound.conversation.repository.MessageRepository;
import com.daocuong.campuslostfound.item.dto.ItemResponse;
import com.daocuong.campuslostfound.item.dto.ModerateItemRequest;
import com.daocuong.campuslostfound.item.dto.ModerationAction;
import com.daocuong.campuslostfound.item.entity.ItemImage;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.item.specification.ItemPostSpecification;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.repository.NotificationRepository;
import com.daocuong.campuslostfound.notification.service.NotificationService;
import com.daocuong.campuslostfound.report.repository.ReportRepository;
import com.daocuong.campuslostfound.storage.service.FileStorageService;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ItemModerationService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ItemPostRepository itemPostRepository;
    private final ItemImageRepository itemImageRepository;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ReportRepository reportRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ItemService itemService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final FileStorageService fileStorageService;

    public ItemModerationService(
            ItemPostRepository itemPostRepository,
            ItemImageRepository itemImageRepository,
            ConversationRepository conversationRepository,
            MessageRepository messageRepository,
            ReportRepository reportRepository,
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            ItemService itemService,
            NotificationService notificationService,
            AuditLogService auditLogService,
            FileStorageService fileStorageService) {
        this.itemPostRepository = itemPostRepository;
        this.itemImageRepository = itemImageRepository;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.reportRepository = reportRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.itemService = itemService;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public Page<ItemResponse> getPendingItems(int page, int size) {
        return getItems(ModerationStatus.PENDING, null, page, size);
    }

    @Transactional(readOnly = true)
    public Page<ItemResponse> getItems(ModerationStatus moderationStatus, ItemStatus itemStatus, int page, int size) {
        validatePageRequest(page, size);
        return itemPostRepository.findAll(
                        ItemPostSpecification.hasModerationStatus(moderationStatus)
                                .and(ItemPostSpecification.hasStatus(itemStatus)),
                        PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .map(itemService::toResponse);
    }

    @Transactional(readOnly = true)
    public ItemResponse getItem(Long id) {
        return itemService.toResponse(getItemOrThrow(id));
    }

    @Transactional
    public ItemResponse approveItem(Long id, Long reviewerId) {
        return restoreItem(id, reviewerId, "Item reviewed and allowed.");
    }

    @Transactional
    public ItemResponse rejectItem(Long id, Long reviewerId, String reason) {
        return hideItem(id, reviewerId, reason);
    }

    @Transactional
    public ItemResponse hideItem(Long id, Long reviewerId) {
        return hideItem(id, reviewerId, "Your item post has been hidden.");
    }

    @Transactional
    public void deleteItem(Long id, Long reviewerId) {
        ItemPost item = getItemOrThrow(id);
        User reviewer = getReviewer(reviewerId);
        Long itemId = item.getId();
        List<String> imageFileKeys = itemImageRepository.findByItemPost_Id(itemId).stream()
                .map(ItemImage::getFileKey)
                .filter(fileKey -> fileKey != null && !fileKey.isBlank())
                .toList();
        List<Long> conversationIds = conversationRepository.findIdsByItemPostId(itemId);
        List<Long> reportIds = conversationIds.isEmpty()
                ? reportRepository.findIdsByItemPostId(itemId)
                : reportRepository.findIdsByItemPostIdOrConversationIds(itemId, conversationIds);

        auditLogService.log(
                reviewer,
                AuditAction.ITEM_DELETED,
                "ITEM",
                itemId,
                "Item permanently deleted by moderation team");

        notificationRepository.deleteByReference("ITEM", itemId);
        if (!reportIds.isEmpty()) {
            notificationRepository.deleteByReferenceIds("REPORT", reportIds);
        }
        if (!conversationIds.isEmpty()) {
            notificationRepository.deleteByReferenceIds("CONVERSATION", conversationIds);
            reportRepository.deleteByItemPostIdOrConversationIds(itemId, conversationIds);
            messageRepository.deleteByConversationIds(conversationIds);
            conversationRepository.deleteByItemPostId(itemId);
        } else {
            reportRepository.deleteByItemPostId(itemId);
        }
        itemImageRepository.deleteByItemPostId(itemId);
        itemPostRepository.delete(item);
        imageFileKeys.forEach(fileStorageService::delete);
    }

    @Transactional
    public ItemResponse moderateItem(Long id, Long moderatorId, ModerateItemRequest request) {
        if (request.action() == ModerationAction.HIDE) {
            return hideItem(id, moderatorId, request.reason());
        }
        if (request.action() == ModerationAction.RESTORE) {
            return restoreItem(id, moderatorId, request.reason());
        }
        throw new BusinessException("Unsupported moderation action");
    }

    @Transactional
    public ItemResponse hideItem(Long id, Long reviewerId, String reason) {
        String trimmedReason = trimRequired(reason);
        ItemPost item = getItemOrThrow(id);
        if (item.getItemStatus() == ItemStatus.DELETED) {
            throw new ConflictException("Deleted item cannot be hidden");
        }
        if (item.getModerationStatus() == ModerationStatus.HIDDEN) {
            throw new ConflictException("Item is already hidden");
        }
        User reviewer = getReviewer(reviewerId);

        item.setModerationStatus(ModerationStatus.HIDDEN);
        item.setReviewedBy(reviewer);
        item.setReviewedAt(LocalDateTime.now(ZoneOffset.UTC));
        item.setRejectionReason(trimmedReason);
        auditLogService.log(
                reviewer,
                AuditAction.ITEM_HIDDEN,
                "ITEM",
                item.getId(),
                "Item hidden: " + trimmedReason);
        notifyItemOwner(item, "Item moderated", "Your item post has been hidden.");

        return itemService.toResponse(item);
    }

    @Transactional
    public ItemResponse restoreItem(Long id, Long reviewerId, String reason) {
        String trimmedReason = trimRequired(reason);
        ItemPost item = getItemOrThrow(id);
        if (item.getItemStatus() == ItemStatus.DELETED) {
            throw new ConflictException("Deleted item cannot be restored");
        }
        if (item.getModerationStatus() == ModerationStatus.VISIBLE) {
            throw new ConflictException("Item is already visible");
        }
        User reviewer = getReviewer(reviewerId);

        item.setModerationStatus(ModerationStatus.VISIBLE);
        item.setReviewedBy(reviewer);
        item.setReviewedAt(LocalDateTime.now(ZoneOffset.UTC));
        item.setRejectionReason(null);
        auditLogService.log(
                reviewer,
                AuditAction.ITEM_RESTORED,
                "ITEM",
                item.getId(),
                "Item restored: " + trimmedReason);
        notifyItemOwner(item, "Item moderated", "Your item post has been restored.");

        return itemService.toResponse(item);
    }

    private void notifyItemOwner(ItemPost item, String title, String message) {
        notificationService.createNotification(
                item.getCreatedBy(),
                NotificationType.ITEM_MODERATED,
                title,
                message,
                "ITEM",
                item.getId());
    }

    private ItemPost getItemOrThrow(Long id) {
        return itemPostRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
    }

    private User getReviewer(Long reviewerId) {
        return userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));
    }

    private void validatePageRequest(int page, int size) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
    }

    private String trimRequired(String value) {
        if (value == null || value.trim().isEmpty()) {
            throw new BusinessException("Reason is required");
        }
        return value.trim();
    }
}
