package com.daocuong.campuslostfound.matching.dto;

import com.daocuong.campuslostfound.item.dto.CategorySummaryResponse;
import com.daocuong.campuslostfound.item.dto.ItemAuthorResponse;
import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import com.daocuong.campuslostfound.university.dto.UniversitySummaryResponse;
import java.time.LocalDateTime;

public record ItemMatchResponse(
        Long itemId,
        String title,
        PostType postType,
        ItemStatus status,
        ModerationStatus moderationStatus,
        CategorySummaryResponse category,
        String publicDescription,
        String color,
        String brand,
        LocalDateTime eventTime,
        UniversitySummaryResponse university,
        String customUniversityName,
        String universityName,
        String locationDetail,
        String location,
        ItemAuthorResponse author,
        String primaryImageUrl,
        Integer matchScore,
        MatchScoreBreakdown scoreBreakdown
) {
}
