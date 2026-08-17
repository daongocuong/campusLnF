package com.daocuong.campuslostfound.item.specification;

import com.daocuong.campuslostfound.item.dto.ItemSearchCriteria;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public final class ItemPostSpecification {

    private ItemPostSpecification() {
    }

    public static Specification<ItemPost> fromCriteria(ItemSearchCriteria criteria) {
        return Specification
                .where(keywordContains(criteria.keyword()))
                .and(hasPostType(criteria.postType()))
                .and(hasCategoryId(criteria.categoryId()))
                .and(hasUniversityId(criteria.universityId()))
                .and(hasStatus(criteria.status()))
                .and(hasModerationStatus(criteria.moderationStatus()))
                .and(eventTimeFrom(criteria.fromDate()))
                .and(eventTimeTo(criteria.toDate()));
    }

    public static Specification<ItemPost> hasPostType(PostType postType) {
        return (root, query, criteriaBuilder) ->
                postType == null ? criteriaBuilder.conjunction() : criteriaBuilder.equal(root.get("postType"), postType);
    }

    public static Specification<ItemPost> hasStatus(ItemStatus status) {
        return (root, query, criteriaBuilder) ->
                status == null ? criteriaBuilder.conjunction() : criteriaBuilder.equal(root.get("itemStatus"), status);
    }

    public static Specification<ItemPost> hasModerationStatus(ModerationStatus moderationStatus) {
        return (root, query, criteriaBuilder) -> moderationStatus == null
                ? criteriaBuilder.conjunction()
                : criteriaBuilder.equal(root.get("moderationStatus"), moderationStatus);
    }

    public static Specification<ItemPost> idNot(Long itemId) {
        return (root, query, criteriaBuilder) ->
                itemId == null ? criteriaBuilder.conjunction() : criteriaBuilder.notEqual(root.get("id"), itemId);
    }

    private static Specification<ItemPost> keywordContains(String keyword) {
        return (root, query, criteriaBuilder) -> {
            String normalizedKeyword = normalizeKeyword(keyword);
            if (normalizedKeyword == null) {
                return criteriaBuilder.conjunction();
            }

            String pattern = "%" + escapeLike(normalizedKeyword) + "%";
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern, '\\'));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("publicDescription")), pattern, '\\'));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("brand")), pattern, '\\'));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("color")), pattern, '\\'));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("locationDetail")), pattern, '\\'));
            predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("customUniversityName")), pattern, '\\'));
            return criteriaBuilder.or(predicates.toArray(Predicate[]::new));
        };
    }

    private static Specification<ItemPost> hasCategoryId(Long categoryId) {
        return (root, query, criteriaBuilder) -> categoryId == null
                ? criteriaBuilder.conjunction()
                : criteriaBuilder.equal(root.get("category").get("id"), categoryId);
    }

    private static Specification<ItemPost> hasUniversityId(Long universityId) {
        return (root, query, criteriaBuilder) -> universityId == null
                ? criteriaBuilder.conjunction()
                : criteriaBuilder.equal(root.get("university").get("id"), universityId);
    }

    private static Specification<ItemPost> eventTimeFrom(LocalDate fromDate) {
        return (root, query, criteriaBuilder) -> fromDate == null
                ? criteriaBuilder.conjunction()
                : criteriaBuilder.greaterThanOrEqualTo(root.get("eventTime"), fromDate.atStartOfDay());
    }

    private static Specification<ItemPost> eventTimeTo(LocalDate toDate) {
        return (root, query, criteriaBuilder) -> {
            if (toDate == null) {
                return criteriaBuilder.conjunction();
            }
            LocalDateTime exclusiveNextDay = toDate.plusDays(1).atStartOfDay();
            return criteriaBuilder.lessThan(root.get("eventTime"), exclusiveNextDay);
        };
    }

    private static String normalizeKeyword(String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return null;
        }
        return keyword.trim().toLowerCase(Locale.ROOT);
    }

    private static String escapeLike(String value) {
        return value
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}
