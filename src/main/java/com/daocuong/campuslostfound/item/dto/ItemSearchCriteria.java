package com.daocuong.campuslostfound.item.dto;

import com.daocuong.campuslostfound.item.entity.ItemStatus;
import com.daocuong.campuslostfound.item.entity.ModerationStatus;
import com.daocuong.campuslostfound.item.entity.PostType;
import java.time.LocalDate;

public record ItemSearchCriteria(
        String keyword,
        PostType postType,
        Long categoryId,
        Long universityId,
        ItemStatus status,
        ModerationStatus moderationStatus,
        LocalDate fromDate,
        LocalDate toDate
) {
}
