package com.daocuong.campuslostfound.item.dto;

import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.university.dto.UniversitySummaryResponse;
import java.time.LocalDateTime;

public record ItemSearchResponse(
        Long id,
        PostType postType,
        String title,
        CategorySummaryResponse category,
        String color,
        String brand,
        String publicDescription,
        LocalDateTime eventTime,
        UniversitySummaryResponse university,
        String customUniversityName,
        String universityName,
        String locationDetail,
        String location,
        ItemStatus status,
        ModerationStatus moderationStatus,
        ItemAuthorResponse author,
        String primaryImageUrl,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
