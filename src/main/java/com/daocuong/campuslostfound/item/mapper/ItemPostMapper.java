package com.daocuong.campuslostfound.item.mapper;

import com.daocuong.campuslostfound.category.entity.Category;
import com.daocuong.campuslostfound.item.dto.ItemAuthorResponse;
import com.daocuong.campuslostfound.item.dto.CategorySummaryResponse;
import com.daocuong.campuslostfound.item.dto.ItemSearchResponse;
import com.daocuong.campuslostfound.item.entity.ItemPost;
import com.daocuong.campuslostfound.university.dto.UniversitySummaryResponse;
import com.daocuong.campuslostfound.university.entity.University;
import com.daocuong.campuslostfound.user.entity.User;

public final class ItemPostMapper {

    private ItemPostMapper() {
    }

    public static ItemSearchResponse toSearchResponse(ItemPost item) {
        return toSearchResponse(item, null);
    }

    public static ItemSearchResponse toSearchResponse(ItemPost item, String primaryImageUrl) {
        return new ItemSearchResponse(
                item.getId(),
                item.getPostType(),
                item.getTitle(),
                toCategorySummary(item.getCategory()),
                item.getColor(),
                item.getBrand(),
                item.getPublicDescription(),
                item.getEventTime(),
                toUniversitySummary(item.getUniversity()),
                item.getCustomUniversityName(),
                universityName(item),
                item.getLocationDetail(),
                formatLocation(item),
                item.getStatus(),
                item.getModerationStatus(),
                toAuthorSummary(item.getCreatedBy()),
                primaryImageUrl,
                item.getCreatedAt(),
                item.getUpdatedAt());
    }

    public static ItemAuthorResponse toAuthorSummary(User user) {
        if (user == null) {
            return null;
        }
        return new ItemAuthorResponse(user.getId(), user.getFullName(), user.getAvatarUrl());
    }

    public static CategorySummaryResponse toCategorySummary(Category category) {
        if (category == null) {
            return null;
        }
        return new CategorySummaryResponse(category.getId(), category.getName(), category.getSlug());
    }

    public static UniversitySummaryResponse toUniversitySummary(University university) {
        if (university == null) {
            return null;
        }
        return new UniversitySummaryResponse(university.getId(), university.getName(), university.getSlug());
    }

    public static String universityName(ItemPost item) {
        if (item == null) {
            return null;
        }
        if (item.getUniversity() != null) {
            return item.getUniversity().getName();
        }
        return item.getCustomUniversityName();
    }

    public static String formatLocation(ItemPost item) {
        if (item == null) {
            return null;
        }
        String universityName = universityName(item);
        String locationDetail = item.getLocationDetail();
        if (universityName == null || universityName.isBlank()) {
            return locationDetail;
        }
        if (locationDetail == null || locationDetail.isBlank()) {
            return universityName;
        }
        return universityName + " — " + locationDetail;
    }
}
