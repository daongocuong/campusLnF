package com.daocuong.campuslostfound.item.service;

import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.category.repository.CategoryRepository;
import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ConflictException;
import com.daocuong.campuslostfound.common.exception.ForbiddenException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.item.dto.CreateItemRequest;
import com.daocuong.campuslostfound.item.dto.ItemImageResponse;
import com.daocuong.campuslostfound.item.dto.ItemResponse;
import com.daocuong.campuslostfound.item.dto.ItemSearchCriteria;
import com.daocuong.campuslostfound.item.dto.ItemSearchResponse;
import com.daocuong.campuslostfound.item.dto.UpdateItemRequest;
import com.daocuong.campuslostfound.item.entity.ItemImage;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.item.mapper.ItemPostMapper;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.item.specification.ItemPostSpecification;
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.university.repository.UniversityRepository;
import com.daocuong.campuslostfound.user.entity.Role;
import com.daocuong.campuslostfound.user.entity.User;
import com.daocuong.campuslostfound.user.repository.UserRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ItemService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int SEARCH_MAX_PAGE_SIZE = 100;
    private static final List<String> ALLOWED_SEARCH_SORT_FIELDS = List.of(
            "createdAt",
            "updatedAt",
            "eventTime",
            "title");

    private final ItemPostRepository itemPostRepository;
    private final ItemImageRepository itemImageRepository;
    private final CategoryRepository categoryRepository;
    private final UniversityRepository universityRepository;
    private final UserRepository userRepository;

    public ItemService(
            ItemPostRepository itemPostRepository,
            ItemImageRepository itemImageRepository,
            CategoryRepository categoryRepository,
            UniversityRepository universityRepository,
            UserRepository userRepository) {
        this.itemPostRepository = itemPostRepository;
        this.itemImageRepository = itemImageRepository;
        this.categoryRepository = categoryRepository;
        this.universityRepository = universityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ItemResponse createItem(CreateItemRequest request, Long currentUserId) {
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Category category = getActiveCategory(request.categoryId());
        UniversitySelection universitySelection = resolveUniversitySelection(
                request.universityId(),
                request.customUniversityName(),
                true);

        ItemPost item = new ItemPost();
        item.setPostType(request.postType());
        item.setItemStatus(ItemStatus.ACTIVE);
        item.setModerationStatus(ModerationStatus.PENDING);
        item.setTitle(requireTrimmed(request.title(), "Title is required"));
        item.setCategory(category);
        item.setColor(trimToNull(request.color()));
        item.setBrand(trimToNull(request.brand()));
        item.setPublicDescription(requireTrimmed(request.publicDescription(), "Public description is required"));
        item.setPrivateIdentifyingFeatures(trimToNull(request.privateIdentifyingFeatures()));
        item.setEventTime(request.eventTime());
        item.setUniversity(universitySelection.university());
        item.setCustomUniversityName(universitySelection.customUniversityName());
        item.setLocationDetail(requireTrimmed(
                request.locationDetail(),
                "Location detail is required",
                255,
                "Location detail"));
        item.setCreatedBy(creator);

        return toResponse(itemPostRepository.save(item));
    }

    @Transactional(readOnly = true)
    public ItemResponse getItem(Long id, Long currentUserId, Role currentUserRole) {
        ItemPost item = getItemOrThrow(id);
        assertVisibleToViewer(item, currentUserId, currentUserRole);
        boolean canViewPrivateFields = canViewPrivateFields(item, currentUserId, currentUserRole);
        return toResponse(item, canViewPrivateFields);
    }

    @Transactional(readOnly = true)
    public Page<ItemResponse> getMyItems(
            Long currentUserId,
            PostType postType,
            ItemStatus status,
            Pageable pageable) {
        Pageable safePageable = capPageSize(pageable);
        return itemPostRepository.findOwnedItems(currentUserId, postType, status, safePageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<ItemSearchResponse> searchItems(
            String keyword,
            PostType postType,
            Long categoryId,
            Long universityId,
            ItemStatus status,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size,
            String sort) {
        validateSearchRequest(categoryId, universityId, fromDate, toDate, page, size);
        ItemStatus effectiveStatus = status == null ? ItemStatus.ACTIVE : status;

        ItemSearchCriteria criteria = new ItemSearchCriteria(
                trimToNull(keyword),
                postType,
                categoryId,
                universityId,
                effectiveStatus,
                ModerationStatus.VISIBLE,
                fromDate,
                toDate);
        Pageable pageable = PageRequest.of(page, size, buildSearchSort(sort));
        Page<ItemPost> items = itemPostRepository.findAll(ItemPostSpecification.fromCriteria(criteria), pageable);
        Map<Long, String> primaryImageUrls = findPrimaryImageUrls(items.getContent());
        return items.map(item -> ItemPostMapper.toSearchResponse(item, primaryImageUrls.get(item.getId())));
    }

    @Transactional
    public ItemResponse updateItem(Long id, UpdateItemRequest request, Long currentUserId) {
        ItemPost item = getItemOrThrow(id);
        assertOwner(item, currentUserId);
        assertEditable(item);

        boolean changed = false;
        if (request.title() != null) {
            item.setTitle(requireTrimmed(request.title(), "Title must not be blank"));
            changed = true;
        }
        if (request.categoryId() != null) {
            item.setCategory(getActiveCategory(request.categoryId()));
            changed = true;
        }
        if (request.color() != null) {
            item.setColor(trimToNull(request.color()));
            changed = true;
        }
        if (request.brand() != null) {
            item.setBrand(trimToNull(request.brand()));
            changed = true;
        }
        if (request.publicDescription() != null) {
            item.setPublicDescription(requireTrimmed(
                    request.publicDescription(),
                    "Public description must not be blank"));
            changed = true;
        }
        if (request.privateIdentifyingFeatures() != null) {
            item.setPrivateIdentifyingFeatures(trimToNull(request.privateIdentifyingFeatures()));
            changed = true;
        }
        if (request.eventTime() != null) {
            item.setEventTime(request.eventTime());
            changed = true;
        }
        if (request.universityId() != null || request.customUniversityName() != null) {
            UniversitySelection universitySelection = resolveUniversitySelection(
                    request.universityId(),
                    request.customUniversityName(),
                    false);
            item.setUniversity(universitySelection.university());
            item.setCustomUniversityName(universitySelection.customUniversityName());
            changed = true;
        }
        if (request.locationDetail() != null) {
            item.setLocationDetail(requireTrimmed(
                    request.locationDetail(),
                    "Location detail must not be blank",
                    255,
                    "Location detail"));
            changed = true;
        }
        if (changed) {
            resetModerationForOwnerEdit(item);
        }

        return toResponse(item);
    }

    @Transactional
    public ItemResponse closeItem(Long id, Long currentUserId) {
        ItemPost item = getItemOrThrow(id);
        assertOwner(item, currentUserId);

        assertOpenForTerminalTransition(item, "Only active items can be closed");
        item.setItemStatus(ItemStatus.CLOSED);
        item.setClosedAt(LocalDateTime.now(ZoneOffset.UTC));

        return toResponse(item);
    }

    @Transactional
    public ItemResponse resolveItem(Long id, Long currentUserId) {
        ItemPost item = getItemOrThrow(id);
        assertOwner(item, currentUserId);

        assertOpenForTerminalTransition(item, "Only active items can be resolved");
        item.setItemStatus(ItemStatus.RESOLVED);
        item.setResolvedAt(LocalDateTime.now(ZoneOffset.UTC));

        return toResponse(item);
    }

    public void assertOwner(ItemPost item, Long currentUserId) {
        Long ownerId = item.getCreatedBy().getId();
        if (!Objects.equals(ownerId, currentUserId)) {
            throw new ForbiddenException("You are not allowed to modify this item");
        }
    }

    public void assertEditable(ItemPost item) {
        if (item.getItemStatus() == ItemStatus.CLOSED || item.getItemStatus() == ItemStatus.RESOLVED) {
            throw new ConflictException("Item cannot be modified after it is closed or resolved");
        }
        if (item.getItemStatus() == ItemStatus.DELETED) {
            throw new ConflictException("Deleted item cannot be modified");
        }
        if (item.getModerationStatus() == ModerationStatus.HIDDEN) {
            throw new ConflictException("Hidden item cannot be modified");
        }
    }

    public ItemPost getItemOrThrow(Long id) {
        return itemPostRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
    }

    public ItemResponse toResponse(ItemPost item) {
        return toResponse(item, true);
    }

    public ItemResponse toResponse(ItemPost item, boolean includePrivateIdentifyingFeatures) {
        List<ItemImageResponse> images = itemImageRepository.findByItemPost_IdOrderBySortOrderAscIdAsc(item.getId())
                .stream()
                .map(this::toImageResponse)
                .toList();

        return new ItemResponse(
                item.getId(),
                item.getPostType(),
                item.getTitle(),
                ItemPostMapper.toCategorySummary(item.getCategory()),
                item.getColor(),
                item.getBrand(),
                item.getPublicDescription(),
                item.getEventTime(),
                ItemPostMapper.toUniversitySummary(item.getUniversity()),
                item.getCustomUniversityName(),
                ItemPostMapper.universityName(item),
                item.getLocationDetail(),
                ItemPostMapper.formatLocation(item),
                item.getItemStatus(),
                item.getModerationStatus(),
                ItemPostMapper.toAuthorSummary(item.getCreatedBy()),
                includePrivateIdentifyingFeatures ? item.getPrivateIdentifyingFeatures() : null,
                item.getRejectionReason(),
                item.getReviewedAt(),
                images,
                item.getResolvedAt(),
                item.getClosedAt(),
                item.getCreatedAt(),
                item.getUpdatedAt());
    }

    private void assertOpenForTerminalTransition(ItemPost item, String message) {
        if (item.getItemStatus() != ItemStatus.ACTIVE) {
            throw new ConflictException(message);
        }
    }

    private Category getActiveCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (!Boolean.TRUE.equals(category.getActive())) {
            throw new ConflictException("Category is not active");
        }
        return category;
    }

    private UniversitySelection resolveUniversitySelection(
            Long universityId,
            String customUniversityName,
            boolean customRequiredWhenMissingUniversity) {
        if (universityId != null) {
            University university = universityRepository.findById(universityId)
                    .orElseThrow(() -> new ResourceNotFoundException("University not found"));
            if (!Boolean.TRUE.equals(university.getActive())) {
                throw new ConflictException("University is not active");
            }
            return new UniversitySelection(university, null);
        }

        if (!customRequiredWhenMissingUniversity && customUniversityName == null) {
            return new UniversitySelection(null, null);
        }

        String customName = requireTrimmed(
                customUniversityName,
                "Custom university name is required",
                150,
                "Custom university name");
        return new UniversitySelection(null, customName);
    }

    private void assertVisibleToViewer(ItemPost item, Long currentUserId, Role currentUserRole) {
        if (isModerator(currentUserRole)
                || Objects.equals(item.getCreatedBy().getId(), currentUserId)
                || item.getModerationStatus() == ModerationStatus.VISIBLE) {
            return;
        }
        throw new ResourceNotFoundException("Item not found");
    }

    private boolean isModerator(Role role) {
        return role == Role.STAFF || role == Role.ADMIN;
    }

    private boolean canViewPrivateFields(ItemPost item, Long currentUserId, Role currentUserRole) {
        return isModerator(currentUserRole) || Objects.equals(item.getCreatedBy().getId(), currentUserId);
    }

    private Map<Long, String> findPrimaryImageUrls(List<ItemPost> items) {
        if (items.isEmpty()) {
            return Map.of();
        }

        List<Long> itemIds = items.stream()
                .map(ItemPost::getId)
                .toList();
        List<Object[]> rows = itemImageRepository.findPrimaryImageUrlsByItemPostIds(itemIds);
        Map<Long, String> primaryImageUrls = new HashMap<>();
        for (Object[] row : rows) {
            if (row.length >= 2 && row[0] instanceof Long itemId && row[1] instanceof String imageUrl) {
                primaryImageUrls.put(itemId, imageUrl);
            }
        }
        return primaryImageUrls;
    }

    private void resetModerationForOwnerEdit(ItemPost item) {
        item.setModerationStatus(ModerationStatus.PENDING);
        item.setReviewedBy(null);
        item.setReviewedAt(null);
        item.setRejectionReason(null);
    }

    private ItemImageResponse toImageResponse(ItemImage image) {
        return new ItemImageResponse(
                image.getId(),
                image.getFileUrl(),
                image.getContentType(),
                image.getFileSize(),
                image.getOriginalName(),
                image.getSortOrder(),
                image.getPrimaryImage(),
                image.getCreatedAt());
    }

    private Pageable capPageSize(Pageable pageable) {
        if (pageable.getPageSize() <= MAX_PAGE_SIZE) {
            return pageable;
        }
        return PageRequest.of(pageable.getPageNumber(), MAX_PAGE_SIZE, pageable.getSort());
    }

    private void validateSearchRequest(
            Long categoryId,
            Long universityId,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size) {
        if (categoryId != null && categoryId <= 0) {
            throw new BusinessException("Category id must be positive");
        }
        if (universityId != null && universityId <= 0) {
            throw new BusinessException("University id must be positive");
        }
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BusinessException("fromDate must be before or equal to toDate");
        }
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > SEARCH_MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + SEARCH_MAX_PAGE_SIZE);
        }
    }

    private Sort buildSearchSort(String sort) {
        if (trimToNull(sort) == null) {
            return defaultSearchSort();
        }

        String[] parts = sort.split(",");
        String field = parts[0].trim();
        if (!ALLOWED_SEARCH_SORT_FIELDS.contains(field)) {
            throw new BusinessException("Unsupported sort field: " + field);
        }

        Sort.Direction direction = Sort.Direction.DESC;
        if (parts.length > 1 && trimToNull(parts[1]) != null) {
            String directionValue = parts[1].trim().toUpperCase(Locale.ROOT);
            try {
                direction = Sort.Direction.fromString(directionValue);
            } catch (IllegalArgumentException exception) {
                throw new BusinessException("Unsupported sort direction: " + parts[1]);
            }
        }
        if (parts.length > 2) {
            throw new BusinessException("Sort must use format field,direction");
        }

        return Sort.by(direction, field).and(Sort.by(Sort.Direction.DESC, "id"));
    }

    private Sort defaultSearchSort() {
        return Sort.by(Sort.Direction.DESC, "createdAt")
                .and(Sort.by(Sort.Direction.DESC, "id"));
    }

    private String requireTrimmed(String value, String message) {
        String trimmed = trimToNull(value);
        if (trimmed == null) {
            throw new BusinessException(message);
        }
        return trimmed;
    }

    private String requireTrimmed(String value, String message, int maxLength, String fieldName) {
        String trimmed = requireTrimmed(value, message);
        if (trimmed.length() > maxLength) {
            throw new BusinessException(fieldName + " must not exceed " + maxLength + " characters");
        }
        return trimmed;
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private record UniversitySelection(University university, String customUniversityName) {
    }
}
