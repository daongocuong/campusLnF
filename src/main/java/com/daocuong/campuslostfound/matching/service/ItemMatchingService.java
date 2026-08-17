package com.daocuong.campuslostfound.matching.service;

import com.daocuong.campuslostfound.common.exception.BusinessException;
import com.daocuong.campuslostfound.common.exception.ForbiddenException;
import com.daocuong.campuslostfound.common.exception.ResourceNotFoundException;
import com.daocuong.campuslostfound.common.response.PageResponse;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.item.mapper.ItemPostMapper;
import com.daocuong.campuslostfound.item.repository.ItemImageRepository;
import com.daocuong.campuslostfound.item.repository.ItemPostRepository;
import com.daocuong.campuslostfound.item.specification.ItemPostSpecification;
import com.daocuong.campuslostfound.matching.dto.ItemMatchResponse;
import com.daocuong.campuslostfound.matching.dto.MatchScoreResult;
import com.daocuong.campuslostfound.matching.strategy.MatchingScoreCalculator;
import com.daocuong.campuslostfound.notification.entity.NotificationType;
import com.daocuong.campuslostfound.notification.service.NotificationService;
import com.daocuong.campuslostfound.user.entity.User;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ItemMatchingService {

    private static final int MAX_PAGE_SIZE = 100;
    private static final int CANDIDATE_LIMIT = 500;

    private final ItemPostRepository itemPostRepository;
    private final ItemImageRepository itemImageRepository;
    private final MatchingScoreCalculator matchingScoreCalculator;
    private final NotificationService notificationService;

    public ItemMatchingService(
            ItemPostRepository itemPostRepository,
            ItemImageRepository itemImageRepository,
            MatchingScoreCalculator matchingScoreCalculator,
            NotificationService notificationService) {
        this.itemPostRepository = itemPostRepository;
        this.itemImageRepository = itemImageRepository;
        this.matchingScoreCalculator = matchingScoreCalculator;
        this.notificationService = notificationService;
    }

    @Transactional
    public PageResponse<ItemMatchResponse> findMatches(Long itemId, Long currentUserId, int page, int size) {
        validatePageRequest(page, size);

        ItemPost source = itemPostRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        assertSourceOwner(source, currentUserId);
        if (source.getItemStatus() != ItemStatus.ACTIVE
                || source.getModerationStatus() != ModerationStatus.VISIBLE) {
            return PageResponse.from(new PageImpl<>(List.of(), PageRequest.of(page, size), 0));
        }

        Specification<ItemPost> candidateSpecification = Specification
                .where(ItemPostSpecification.hasPostType(oppositePostType(source.getPostType())))
                .and(ItemPostSpecification.hasStatus(ItemStatus.ACTIVE))
                .and(ItemPostSpecification.hasModerationStatus(ModerationStatus.VISIBLE))
                .and(ItemPostSpecification.idNot(source.getId()));

        List<ScoredCandidate> sortedCandidates = itemPostRepository.findAll(
                        candidateSpecification,
                        PageRequest.of(0, CANDIDATE_LIMIT, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .getContent()
                .stream()
                .map(candidate -> new ScoredCandidate(candidate, matchingScoreCalculator.calculate(source, candidate)))
                .sorted(candidateComparator())
                .toList();
        sortedCandidates.forEach(candidate -> notifyMatchedOwners(source, candidate.item()));

        int totalElements = sortedCandidates.size();
        int fromIndex = Math.toIntExact(Math.min((long) page * size, totalElements));
        int toIndex = Math.min(fromIndex + size, totalElements);
        List<ScoredCandidate> pageCandidates = sortedCandidates.subList(fromIndex, toIndex);
        Map<Long, String> primaryImageUrls = findPrimaryImageUrls(pageCandidates);
        List<ItemMatchResponse> content = pageCandidates
                .stream()
                .map(scoredCandidate -> toMatchResponse(
                        scoredCandidate.item(),
                        scoredCandidate.score(),
                        primaryImageUrls.get(scoredCandidate.item().getId())))
                .toList();

        return PageResponse.from(new PageImpl<>(content, PageRequest.of(page, size), totalElements));
    }

    private void notifyMatchedOwners(ItemPost source, ItemPost matchedItem) {
        notifyMatch(source.getCreatedBy(), source, matchedItem);
        notifyMatch(matchedItem.getCreatedBy(), matchedItem, source);
    }

    private void notifyMatch(User recipient, ItemPost ownedItem, ItemPost matchedItem) {
        Long firstItemId = Math.min(ownedItem.getId(), matchedItem.getId());
        Long secondItemId = Math.max(ownedItem.getId(), matchedItem.getId());
        String dedupKey = "MATCH_FOUND:" + recipient.getId() + ":" + firstItemId + ":" + secondItemId;
        notificationService.createNotification(
                recipient,
                NotificationType.MATCH_FOUND,
                "Potential item match found",
                "A related " + matchedItem.getPostType().name() + " post may match your item.",
                "ITEM",
                matchedItem.getId(),
                dedupKey);
    }

    private void assertSourceOwner(ItemPost item, Long currentUserId) {
        if (item.getCreatedBy() != null && item.getCreatedBy().getId().equals(currentUserId)) {
            return;
        }
        throw new ForbiddenException("You are not allowed to view matches for this item");
    }

    private Comparator<ScoredCandidate> candidateComparator() {
        return Comparator
                .comparingInt((ScoredCandidate candidate) -> candidate.score().totalScore())
                .reversed()
                .thenComparing(candidate -> candidate.item().getEventTime(), nullsLastDescending())
                .thenComparing(candidate -> candidate.item().getCreatedAt(), nullsLastDescending())
                .thenComparing(candidate -> candidate.item().getId(), nullsLastDescending());
    }

    private <T extends Comparable<? super T>> Comparator<T> nullsLastDescending() {
        return Comparator.nullsLast(Comparator.reverseOrder());
    }

    private ItemMatchResponse toMatchResponse(ItemPost item, MatchScoreResult scoreResult, String primaryImageUrl) {
        return new ItemMatchResponse(
                item.getId(),
                item.getTitle(),
                item.getPostType(),
                item.getItemStatus(),
                item.getModerationStatus(),
                ItemPostMapper.toCategorySummary(item.getCategory()),
                item.getPublicDescription(),
                item.getColor(),
                item.getBrand(),
                item.getEventTime(),
                ItemPostMapper.toUniversitySummary(item.getUniversity()),
                item.getCustomUniversityName(),
                ItemPostMapper.universityName(item),
                item.getLocationDetail(),
                ItemPostMapper.formatLocation(item),
                ItemPostMapper.toAuthorSummary(item.getCreatedBy()),
                primaryImageUrl,
                scoreResult.totalScore(),
                scoreResult.scoreBreakdown());
    }

    private Map<Long, String> findPrimaryImageUrls(List<ScoredCandidate> candidates) {
        if (candidates.isEmpty()) {
            return Map.of();
        }

        List<Long> itemIds = candidates.stream()
                .map(candidate -> candidate.item().getId())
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

    private PostType oppositePostType(PostType postType) {
        if (postType == PostType.LOST) {
            return PostType.FOUND;
        }
        if (postType == PostType.FOUND) {
            return PostType.LOST;
        }
        throw new BusinessException("Unsupported post type");
    }

    private void validatePageRequest(int page, int size) {
        if (page < 0) {
            throw new BusinessException("Page must be greater than or equal to 0");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException("Size must be between 1 and " + MAX_PAGE_SIZE);
        }
    }

    private record ScoredCandidate(ItemPost item, MatchScoreResult score) {
    }
}
